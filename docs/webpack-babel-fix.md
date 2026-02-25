# Web build: use full Babel config in Webpack

Your webpack config only passes **presets** from `babel.config.js` and hardcodes `plugins: ['react-native-web']`. So the react-native-safe-touch Babel plugin (and other plugins like module-resolver, reanimated) **never run** for the web build.

## Fix

Load the **full** Babel config and use it in `babel-loader`, then add `'react-native-web'` to the plugins list if needed.

**Before (current):**

```js
const { presets } = require(`${appDirectory}/babel.config.js`);
// ...
const babelLoaderConfiguration = {
    // ...
    use: {
        loader: 'babel-loader',
        options: {
            cacheDirectory: true,
            compact: process.env.mode === 'production',
            presets,
            plugins: ['react-native-web']   // ← only this; babel.config.js plugins ignored
        }
    }
};
```

**After (fixed):**

```js
const babelConfig = require(`${appDirectory}/babel.config.js`);
const presets = babelConfig.presets || [];
const configPlugins = babelConfig.plugins || [];
// react-native-web is required for web; add it if not already in babel.config.js
const plugins = configPlugins.includes('react-native-web')
    ? configPlugins
    : ['react-native-web', ...configPlugins];

const babelLoaderConfiguration = {
    test: /\.js$|tsx?$/,
    include: [
        path.resolve(__dirname, 'index.web.js'),
        path.resolve(__dirname, 'CustomerApp/'),
        path.resolve(__dirname, 'T2SBaseModule/'),
        path.resolve(__dirname, 'Library/'),
        path.resolve(__dirname, 'AppModules/'),
        path.resolve(__dirname, 'FoodHubApp/'),
        path.resolve(__dirname, 'FranchiseApp/'),
        path.resolve(__dirname, 'Stockhub/'),
        ...compileNodeModules
    ],
    use: {
        loader: 'babel-loader',
        options: {
            cacheDirectory: true,
            compact: process.env.mode === 'production',
            presets,
            plugins
        }
    }
};
```

After this change, the web build will use the same Babel config as native (including react-native-safe-touch and reanimated). Clear the webpack cache and rebuild:

```bash
rm -rf node_modules/.cache
# then run your web build
```
