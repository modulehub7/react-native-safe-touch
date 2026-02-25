import React from 'react';
import {
  TouchableOpacity as RNTouchableOpacity,
  TouchableHighlight as RNTouchableHighlight,
  type GestureResponderEvent,
} from 'react-native';
import { shouldBlockPress } from './debounceState';

type TouchableOpacityProps = React.ComponentProps<typeof RNTouchableOpacity>;
type TouchableHighlightProps = React.ComponentProps<typeof RNTouchableHighlight>;

function copyStatics(Wrapped: object, Original: object): void {
  const keys = Object.keys(Original);
  keys.forEach((key) => {
    if (key !== 'default' && key !== 'length' && key !== 'name' && key !== 'prototype') {
      try {
        (Wrapped as Record<string, unknown>)[key] = (Original as Record<string, unknown>)[key];
      } catch {
        // ignore
      }
    }
  });
}

const PatchedTouchableOpacity = React.forwardRef<
  React.ElementRef<typeof RNTouchableOpacity>,
  TouchableOpacityProps
>(function PatchedTouchableOpacity(props, ref) {
  const { onPress, ...rest } = props;

  const wrappedOnPress = React.useCallback(
    (event: GestureResponderEvent) => {
      if (shouldBlockPress()) return;
      onPress?.(event);
    },
    [onPress]
  );

  return (
    <RNTouchableOpacity ref={ref} {...rest} onPress={wrappedOnPress} />
  );
});

copyStatics(PatchedTouchableOpacity, RNTouchableOpacity);
PatchedTouchableOpacity.displayName = 'SafeTouch(TouchableOpacity)';

const PatchedTouchableHighlight = React.forwardRef<
  React.ElementRef<typeof RNTouchableHighlight>,
  TouchableHighlightProps
>(function PatchedTouchableHighlight(props, ref) {
  const { onPress, ...rest } = props;

  const wrappedOnPress = React.useCallback(
    (event: GestureResponderEvent) => {
      if (shouldBlockPress()) return;
      onPress?.(event);
    },
    [onPress]
  );

  return (
    <RNTouchableHighlight ref={ref} {...rest} onPress={wrappedOnPress} />
  );
});

copyStatics(PatchedTouchableHighlight, RNTouchableHighlight);
PatchedTouchableHighlight.displayName = 'SafeTouch(TouchableHighlight)';

export const SafeTouchableOpacity = PatchedTouchableOpacity;
export const SafeTouchableHighlight = PatchedTouchableHighlight;

export function patchTouchableOpacity(RN: typeof import('react-native')): void {
  try {
    (RN as Record<string, unknown>).TouchableOpacity =
      PatchedTouchableOpacity as unknown as typeof RNTouchableOpacity;
  } catch {
    // Read-only exports; use Babel plugin or SafeTouchableOpacity.
  }
}

export function patchTouchableHighlight(RN: typeof import('react-native')): void {
  try {
    (RN as Record<string, unknown>).TouchableHighlight =
      PatchedTouchableHighlight as unknown as typeof RNTouchableHighlight;
  } catch {
    // Read-only exports; use Babel plugin or SafeTouchableHighlight.
  }
}
