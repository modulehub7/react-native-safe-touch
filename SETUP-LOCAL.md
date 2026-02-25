# Install from local and test in a new React Native project

Use these steps in order. Replace `PATH_TO_YOUR_NEW_RN_PROJECT` with your new project folder (e.g. `~/MySafeTouchTest`).

---

## Step 1: Build the package (once)

In the **react-native-safe-touch** folder:

```bash
cd /Users/Manoj/react-native-safe-touch
npm install
npm run build
```

You should see a `lib/` folder with `.js` files. Leave this terminal.

---

## Step 2: Install the package in your new RN project (local path)

In your **new React Native project** folder, install using the **absolute path** to react-native-safe-touch:

```bash
cd PATH_TO_YOUR_NEW_RN_PROJECT
npm install /Users/Manoj/react-native-safe-touch
```

Example if your project is at `~/projects/MySafeTouchTest`:

```bash
cd ~/projects/MySafeTouchTest
npm install /Users/Manoj/react-native-safe-touch
```

This adds something like `"react-native-safe-touch": "file:/Users/Manoj/react-native-safe-touch"` to your `package.json` and copies/links it into `node_modules`.

---

## Step 3: Add the Babel plugin

Open your new project’s **`babel.config.js`** (in the project root, same folder as `package.json`).

**If the file looks like this (default):**

```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
};
```

**Replace it with:**

```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-safe-touch/babel-plugin-react-native-safe-touch'],
};
```

**If you already have other plugins** (e.g. reanimated), add the safe-touch plugin **before** them, and keep **reanimated last**:

```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-safe-touch/babel-plugin-react-native-safe-touch',
    'react-native-reanimated/plugin',  // must be last if you use it
  ],
};
```

Save the file.

---

## Step 4: Call safeTouch() and use a touchable in App

Open your **`App.js`** (or `App.tsx`). At the top, import and call `safeTouch()` once, then use `Pressable` or `TouchableOpacity` from `react-native` as usual.

**Minimal example:**

```js
import React from 'react';
import { safeTouch } from 'react-native-safe-touch';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

safeTouch({ debounce: 2000 });

export default function App() {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => console.log('Pressed at', new Date().toISOString())}
      >
        <Text>Tap many times quickly</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  button: { padding: 16, backgroundColor: '#0a7ea4', borderRadius: 8 },
});
```

Save the file.

---

## Step 5: Clear cache and run

From your **new RN project** folder:

```bash
cd PATH_TO_YOUR_NEW_RN_PROJECT
npx react-native start --reset-cache
```

In another terminal, run the app:

```bash
cd PATH_TO_YOUR_NEW_RN_PROJECT
npx react-native run-ios
# or
npx react-native run-android
```

---

## Step 6: Verify

Tap the button many times quickly. You should see **only one** log every 2 seconds (e.g. “Pressed at 2025-…”). If you see a log on **every** tap, the plugin is not running (see below).

---

## If you still see a log on every tap (plugin not running)

**Option A — Use direct import (works immediately, no Babel):**

In `App.tsx` (or `App.js`), import the touchable from the package instead of from `react-native`:

```tsx
import React from 'react';
import { safeTouch } from 'react-native-safe-touch';
import { View, Text, StyleSheet } from 'react-native';
import { TouchableOpacity } from 'react-native-safe-touch';

safeTouch({ debounce: 2000 });

export default function App() {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => console.log('Pressed at', new Date().toISOString())}
      >
        <Text>Tap many times quickly</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  button: { padding: 16, backgroundColor: '#0a7ea4', borderRadius: 8 },
});
```

Only the touchable is imported from `react-native-safe-touch`; the rest stays from `react-native`. You should now see **one** log per 2 seconds when tapping fast.

**Option B — Get the Babel plugin working:**

1. **Config file name:** Ensure the file is **`babel.config.js`** in the **project root** (same folder as `package.json`). Some setups use `babel.config.cjs` or `.babelrc`; Metro must load the file that contains the plugin.
2. **Stop Metro and clear caches:** Stop the Metro process (Ctrl+C), then:
   ```bash
   rm -rf node_modules/.cache
   npx react-native start --reset-cache
   ```
   Rebuild and run the app again (e.g. `npx react-native run-ios`).
3. **Plugin resolution:** If the project uses `file:/Users/Manoj/react-native-safe-touch`, the plugin is at `node_modules/react-native-safe-touch/babel-plugin-react-native-safe-touch.js`. Using `'react-native-safe-touch/babel-plugin-react-native-safe-touch'` in `babel.config.js` is correct. If the package is linked or in a custom path, use the full path to the plugin file in `babel.config.js`, e.g. `require.resolve('react-native-safe-touch/babel-plugin-react-native-safe-touch')`.
4. **New React Native (0.76+):** If the default template uses a different Babel entry, ensure that entry (e.g. in `metro.config.js` or the template’s babel config) includes the plugin.

---

## Checklist

- [ ] Step 1: `npm run build` in `/Users/Manoj/react-native-safe-touch`
- [ ] Step 2: `npm install /Users/Manoj/react-native-safe-touch` in your new project
- [ ] Step 3: Added `'react-native-safe-touch/babel-plugin-react-native-safe-touch'` to `plugins` in `babel.config.js`
- [ ] Step 4: `safeTouch({ debounce: 2000 })` at top of App and a `TouchableOpacity` / `Pressable` that logs on press
- [ ] Step 5: `npx react-native start --reset-cache` then run the app
