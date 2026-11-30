// The things that decide whether an update installs over the old app and keeps its data. Android refuses an update
// with a different package id or signing key, or a versionCode that isn't higher; then the only way forward is to
// uninstall, which deletes everything. Runs in CI on every push.
//   - one version everywhere (app.json, the three package.json files, the app's dependency on core, CHANGELOG);
//   - versionCode = major·10000 + minor·100 + patch, so it always rises with the version;
//   - the package id and the database file name never change.
// The signing key lives in EAS ("Build Credentials … (default)"); never switch eas.json to local credentials.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const json = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8")) as Record<string, unknown>;
const app = (json("app/app.json").expo ?? {}) as { version: string; android: { package: string; versionCode: number } };
const problems: string[] = [];

const PACKAGE_ID = "eu.lenagibson.kanjiskole";
const DB_FILE = "kanjiskole.db";

const v = app.version;
const [major, minor, patch] = v.split(".").map(Number) as [number, number, number];
if (![major, minor, patch].every(Number.isInteger)) problems.push(`app.json version ${v} is not x.y.z`);
const code = major * 10000 + minor * 100 + patch;
if (app.android.versionCode !== code) problems.push(`versionCode ${app.android.versionCode}, expected ${code} for ${v}`);
if (app.android.package !== PACKAGE_ID) problems.push(`android.package changed to ${app.android.package}: installs could no longer update`);

for (const p of ["package.json", "app/package.json", "packages/core/package.json"]) {
  if (json(p).version !== v) problems.push(`${p} is ${String(json(p).version)}, app.json is ${v}`);
}
const coreDep = (json("app/package.json").dependencies as Record<string, string>)["@kanjiskole/core"];
if (coreDep !== v) problems.push(`app depends on @kanjiskole/core ${coreDep}, expected ${v}`);
if (!readFileSync(join(root, "CHANGELOG.md"), "utf8").includes(`## [${v}]`)) problems.push(`CHANGELOG.md has no entry for ${v}`);
if (!readFileSync(join(root, "app/src/storage/store.native.ts"), "utf8").includes(`"${DB_FILE}"`)) problems.push(`the database file is no longer ${DB_FILE}: existing progress would not be found`);
const eas = json("app/eas.json") as { build: Record<string, { credentialsSource?: string }> };
for (const [name, profile] of Object.entries(eas.build)) {
  if (profile.credentialsSource === "local") problems.push(`eas.json profile ${name} uses local credentials: builds must keep the EAS signing key`);
}

if (problems.length) {
  for (const p of problems) console.error(p);
  process.exit(1);
}
console.log(`release ${v} (versionCode ${code}): package id, database and signing setup unchanged`);
