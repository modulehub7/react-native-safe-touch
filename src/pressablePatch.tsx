import React from 'react';
import { Pressable as RNPressable, type GestureResponderEvent } from 'react-native';
import { shouldBlockPress } from './debounceState';

type PressableProps = React.ComponentProps<typeof RNPressable>;

function copyStatics(Wrapped: object, Original: object): void {
  const keys = Object.keys(Original);
  keys.forEach((key) => {
    if (key !== 'default' && key !== 'length' && key !== 'name' && key !== 'prototype') {
      try {
        (Wrapped as Record<string, unknown>)[key] = (Original as Record<string, unknown>)[key];
      } catch {
        // ignore read-only or getter-only props
      }
    }
  });
}

const PatchedPressable = React.forwardRef<React.ElementRef<typeof RNPressable>, PressableProps>(
  function PatchedPressable(props, ref) {
    const { onPress, ...rest } = props;

    const wrappedOnPress = React.useCallback(
      (event: GestureResponderEvent) => {
        if (shouldBlockPress()) return;
        onPress?.(event);
      },
      [onPress]
    );

    return (
      <RNPressable
        ref={ref}
        {...rest}
        onPress={wrappedOnPress}
      />
    );
  }
);

copyStatics(PatchedPressable, RNPressable);
PatchedPressable.displayName = 'SafeTouch(Pressable)';

export const SafePressable = PatchedPressable;

export function patchPressable(RN: typeof import('react-native')): void {
  try {
    (RN as Record<string, unknown>).Pressable = PatchedPressable as unknown as typeof RNPressable;
  } catch {
    // Read-only exports (e.g. Hermes, react-native-web); use Babel plugin or SafePressable.
  }
}
