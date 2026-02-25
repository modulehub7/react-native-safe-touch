import { setDebounce } from './debounceState';
import { patchPressable } from './pressablePatch';
import { patchTouchableOpacity, patchTouchableHighlight } from './touchablePatch';
import { patchButton } from './buttonPatch';

const RN = require('react-native') as typeof import('react-native');

export interface SafeTouchOptions {
  /**
   * Minimum time in milliseconds between allowed presses.
   * Taps within this window are ignored. Default: 500.
   */
  debounce?: number;
}

const DEFAULT_DEBOUNCE_MS = 500;

/**
 * Patches React Native's Pressable, TouchableOpacity, TouchableHighlight and Button
 * so that rapid taps are ignored globally. Call once in your app (e.g. in App.js
 * before NavigationContainer).
 *
 * When the runtime has read-only exports (e.g. Hermes, react-native-web), patching
 * is skipped. Use the Babel plugin so imports from 'react-native' are rewritten to
 * use the debounced components — no screen changes needed.
 *
 * @param options - Optional config. `debounce`: ms between allowed presses (default 500).
 *
 * @example
 * import { safeTouch } from 'react-native-safe-touch';
 * safeTouch({ debounce: 600 });
 */
export function safeTouch(options?: SafeTouchOptions): void {
  const debounce = options?.debounce ?? DEFAULT_DEBOUNCE_MS;
  setDebounce(debounce);

  try {
    patchPressable(RN);
  } catch {
    // no-op when exports are read-only
  }
  try {
    patchTouchableOpacity(RN);
    patchTouchableHighlight(RN);
    patchButton(RN);
  } catch {
    // no-op
  }
}

// Re-export so Babel plugin can rewrite: import { Pressable } from 'react-native' → from 'react-native-safe-touch'
export { SafePressable as Pressable, SafePressable } from './pressablePatch';
export {
  SafeTouchableOpacity as TouchableOpacity,
  SafeTouchableHighlight as TouchableHighlight,
  SafeTouchableOpacity,
  SafeTouchableHighlight,
} from './touchablePatch';
export { SafeButton as Button, SafeButton } from './buttonPatch';
