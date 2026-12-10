/**
 * The name under the app icon (Bob, 2026-12-10): „Dobranoc” on iOS (CFBundleDisplayName) and Android (the launcher's
 * `app_name`), while the store listings keep the full name („Dobranoc, zwierzątka” / „Dobranoc – Goodnight Animals”,
 * store.config.json). `expo.name` stays as it is: it also names the generated native project, and the bundle id is
 * set on its own (`ios.bundleIdentifier`, `android.package`).
 */
const { AndroidConfig, withInfoPlist, withStringsXml } = require('expo/config-plugins');

module.exports = function withIconName(config, { name = 'Dobranoc' } = {}) {
  config = withInfoPlist(config, (c) => {
    c.modResults.CFBundleDisplayName = name;
    return c;
  });
  config = withStringsXml(config, (c) => {
    c.modResults = AndroidConfig.Strings.setStringItem([AndroidConfig.Resources.buildResourceItem({ name: 'app_name', value: name })], c.modResults);
    return c;
  });
  return config;
};
