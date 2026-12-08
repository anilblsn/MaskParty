const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const DEFAULT_ICON_DIR = 'assets/images/iosicons';

function copyDirectory(source, destination) {
  fs.mkdirSync(destination, { recursive: true });

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
    } else {
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

function findAppIconSet(directory) {
  if (!fs.existsSync(directory)) {
    return null;
  }

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory() && entry.name === 'AppIcon.appiconset') {
      return entryPath;
    }

    if (entry.isDirectory()) {
      const nested = findAppIconSet(entryPath);
      if (nested) {
        return nested;
      }
    }
  }

  return null;
}

function withIosAppIcon(config, props = {}) {
  const iconDir = props.iconDir ?? DEFAULT_ICON_DIR;

  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const iosProjectRoot = config.modRequest.platformProjectRoot;
      const sourceDir = path.join(projectRoot, iconDir);

      if (!fs.existsSync(sourceDir)) {
        throw new Error(
          `[with-ios-app-icon] Icon set not found at ${sourceDir}. Expected an App Icon set folder with Contents.json.`,
        );
      }

      if (!fs.existsSync(path.join(sourceDir, 'Contents.json'))) {
        throw new Error(
          `[with-ios-app-icon] Contents.json missing in ${sourceDir}. Use a valid AppIcon.appiconset export.`,
        );
      }

      const appIconSetPath = findAppIconSet(iosProjectRoot);
      if (!appIconSetPath) {
        throw new Error(
          '[with-ios-app-icon] AppIcon.appiconset not found in iOS project. Run "npx expo prebuild --platform ios" first.',
        );
      }

      fs.rmSync(appIconSetPath, { recursive: true, force: true });
      copyDirectory(sourceDir, appIconSetPath);

      return config;
    },
  ]);
}

module.exports = withIosAppIcon;
