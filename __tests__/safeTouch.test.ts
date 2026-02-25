/**
 * Tests that patch functions replace components on the given RN module.
 * react-native is mocked via jest.config.js moduleNameMapper -> __mocks__/react-native.js
 */
describe('safeTouch patches', () => {
  const originalPressable = () => null;
  const originalTouchableOpacity = () => null;
  const originalTouchableHighlight = () => null;
  const originalButton = () => null;

  let mockRN: {
    Pressable: typeof originalPressable;
    TouchableOpacity: typeof originalTouchableOpacity;
    TouchableHighlight: typeof originalTouchableHighlight;
    Button: typeof originalButton;
  };

  beforeEach(() => {
    mockRN = {
      Pressable: originalPressable,
      TouchableOpacity: originalTouchableOpacity,
      TouchableHighlight: originalTouchableHighlight,
      Button: originalButton,
    };
  });

  it('replaces Pressable, TouchableOpacity, TouchableHighlight, Button on the given module', () => {
    // We test the real safeTouch by requiring index which uses require('react-native').
    // So we need to mock 'react-native' before requiring. jest.mock is hoisted, so we use
    // a different approach: the actual index.ts does require('react-native'). So when we
    // run tests, the real react-native (or our mock) is used. We can't easily replace
    // require('react-native') in the index without changing the implementation.
    // So instead, test the patch functions directly by passing a mock RN object.
    const { patchPressable } = require('../src/pressablePatch');
    const { patchTouchableOpacity, patchTouchableHighlight } = require('../src/touchablePatch');
    const { patchButton } = require('../src/buttonPatch');

    expect(mockRN.Pressable).toBe(originalPressable);
    patchPressable(mockRN as unknown as typeof import('react-native'));
    expect(mockRN.Pressable).not.toBe(originalPressable);

    expect(mockRN.TouchableOpacity).toBe(originalTouchableOpacity);
    patchTouchableOpacity(mockRN as unknown as typeof import('react-native'));
    expect(mockRN.TouchableOpacity).not.toBe(originalTouchableOpacity);

    expect(mockRN.TouchableHighlight).toBe(originalTouchableHighlight);
    patchTouchableHighlight(mockRN as unknown as typeof import('react-native'));
    expect(mockRN.TouchableHighlight).not.toBe(originalTouchableHighlight);

    expect(mockRN.Button).toBe(originalButton);
    patchButton(mockRN as unknown as typeof import('react-native'));
    expect(mockRN.Button).not.toBe(originalButton);
  });
});
