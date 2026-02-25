'use strict';

const TOUCHABLES = new Set(['Pressable', 'TouchableOpacity', 'TouchableHighlight', 'Button']);

function isRequireReactNative(node) {
  return (
    node &&
    node.type === 'CallExpression' &&
    node.callee?.name === 'require' &&
    node.arguments?.length === 1 &&
    node.arguments[0]?.type === 'StringLiteral' &&
    node.arguments[0].value === 'react-native'
  );
}

module.exports = function reactNativeSafeTouchPlugin(babel) {
  const t = babel.types;

  return {
    name: 'react-native-safe-touch',
    visitor: {
      // import { View, TouchableOpacity } from 'react-native'
      ImportDeclaration(path) {
        const source = path.node.source?.value;
        if (source !== 'react-native' || !path.node.specifiers?.length) return;

        const specifiers = path.node.specifiers;
        const touch = [];
        const rest = [];

        for (const s of specifiers) {
          if (s.type === 'ImportSpecifier' && s.imported?.name && TOUCHABLES.has(s.imported.name)) {
            touch.push(s);
          } else {
            rest.push(s);
          }
        }

        if (touch.length === 0) return;

        const newSpecifiers = touch.map((s) =>
          t.importSpecifier(
            t.identifier(s.local?.name || s.imported.name),
            t.identifier(s.imported.name)
          )
        );

        path.insertAfter(
          t.importDeclaration(newSpecifiers, t.stringLiteral('react-native-safe-touch'))
        );

        path.node.specifiers = rest;

        if (rest.length === 0) {
          path.remove();
        }
      },

      // const { View, TouchableOpacity } = require('react-native')
      VariableDeclarator(path) {
        const { id, init } = path.node;
        if (!isRequireReactNative(init) || id?.type !== 'ObjectPattern' || !id.properties?.length) return;

        const touchProps = [];
        const restProps = [];

        for (const prop of id.properties) {
          const key = prop.key?.name || prop.key?.value;
          const valueName = prop.value?.name || prop.value?.value || key;
          if (TOUCHABLES.has(key)) {
            touchProps.push(prop);
          } else {
            restProps.push(prop);
          }
        }

        if (touchProps.length === 0) return;

        const requireSafeTouch = t.callExpression(t.identifier('require'), [
          t.stringLiteral('react-native-safe-touch'),
        ]);

        function makeObjectProperty(prop) {
          const keyName = prop.key?.name ?? prop.key?.value;
          const valueName = prop.value?.name ?? prop.value?.value ?? keyName;
          const shorthand = keyName === valueName;
          return t.objectProperty(
            t.identifier(keyName),
            t.identifier(valueName),
            shorthand,
            true
          );
        }

        if (restProps.length === 0) {
          // Only touchables: replace with single require('react-native-safe-touch') destructure
          path.node.id = t.objectPattern(touchProps.map(makeObjectProperty));
          path.node.init = requireSafeTouch;
          return;
        }

        // Both: keep rest from require('react-native'), add new line for touch from require('react-native-safe-touch')
        path.node.id = t.objectPattern(restProps);
        path.insertAfter(
          t.variableDeclaration('const', [
            t.variableDeclarator(
              t.objectPattern(touchProps.map(makeObjectProperty)),
              requireSafeTouch
            ),
          ])
        );
      },
    },
  };
};
