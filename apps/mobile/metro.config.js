// Learn more https://docs.expo.dev/guides/customizing-metro
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// apps/mobile is not an npm workspace, but it sits inside the monorepo whose
// root node_modules holds the web app's React 19.2. Block that folder so a
// missing dependency fails loudly instead of silently bundling the web app's
// copy.
const repoNodeModules = path.resolve(__dirname, "../../node_modules");
const escaped = repoNodeModules.replace(/[/\\^$*+?.()|[\]{}]/g, "\\$&");
const blockList = [new RegExp(`^${escaped}[/\\\\].*`)];
const existing = config.resolver.blockList;
config.resolver.blockList = existing ? [...(Array.isArray(existing) ? existing : [existing]), ...blockList] : blockList;

module.exports = config;
