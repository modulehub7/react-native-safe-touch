import React from 'react';
import { Button as RNButton, type GestureResponderEvent } from 'react-native';
import { shouldBlockPress } from './debounceState';

type ButtonProps = React.ComponentProps<typeof RNButton>;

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

const PatchedButton = React.forwardRef<React.ElementRef<typeof RNButton>, ButtonProps>(
  function PatchedButton(props, ref) {
    const { onPress, ...rest } = props;

    const wrappedOnPress = React.useCallback(
      (event: GestureResponderEvent) => {
        if (shouldBlockPress()) return;
        onPress?.(event);
      },
      [onPress]
    );

    return <RNButton ref={ref} {...rest} onPress={wrappedOnPress} />;
  }
);

copyStatics(PatchedButton, RNButton);
PatchedButton.displayName = 'SafeTouch(Button)';

export const SafeButton = PatchedButton;

export function patchButton(RN: typeof import('react-native')): void {
  try {
    (RN as Record<string, unknown>).Button = PatchedButton as unknown as typeof RNButton;
  } catch {
    // Read-only exports; use Babel plugin or SafeButton.
  }
}
