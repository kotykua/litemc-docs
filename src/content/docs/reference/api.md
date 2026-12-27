---
title: API overview
description: LiteMC's public classes — what they do, what throws, and where to look next.
---

All public classes live in the package `io.github.kotykua.litemc`. LiteMC is a library — the classes below are the building blocks for your launcher.

| Class | Purpose |
|---|---|
| [`MinecraftLauncher`](#minecraftlauncher) | Entry point: version catalog, installations, loaders, OptiFine, Modrinth, CurseForge, JDKs, Microsoft sign-in |
| [`Installation`](#installation) | A prepared client in its own game directory — launch with a nickname or an account |
| [`LaunchOptions`](#launchoptions) (+ `Resolution`) | Java executable, max heap (MiB), optional resolution, extra JVM arguments |
| [`VersionCatalog`](#versioncatalog) | `latestRelease()`, `latestSnapshot()`, `versions()`, `require(id)` |
| [`VersionInfo`](#versioninfo) | Version ID, type, required Java major version |
| [`Loader`](#loader) | `FORGE`, `NEOFORGE`, `FABRIC`, `QUILT`, `LITELOADER` |
| [`OptiFineVersion`](#optifineversion) | BMCLAPI build descriptor; `isPreview()` |
| [`ModrinthProject`](#modrinthproject) / [`ModrinthVersion`](#modrinthversion) / [`ModrinthFile`](#modrinthfile) | Modrinth projects, versions and their files |
| [`CurseForgeProject`](#curseforgeproject) / [`CurseForgeFile`](#curseforgefile) | CurseForge projects and their downloadable files |
| [`MicrosoftAccount`](#microsoftaccount) / [`MicrosoftLoginProgress`](#microsoftloginprogress) | Sign-in, `load()` / `save()` / `refresh()`; login stages |
| [`ModpackInstallation`](#modpackinstallation) | Base installation, pack index and deployed files |
| [`InstallProgress`](#installprogress) | Per-file progress: `completed()`, `total()`, `file()`, `downloaded()` |

### `MinecraftLauncher`

Constructors:

- `MinecraftLauncher(Path cacheDirectory)` — public endpoints (Mojang manifest, Adoptium, BMCLAPI, Modrinth, CurseForge without an API key).
- `MinecraftLauncher(Path cacheDirectory, String curseforgeApiKey)` — same, plus CurseForge API key access.

Key methods:

- `versions()` → `VersionCatalog` — Mojang's version manifest (cached).
- `versionInfo(String versionId)` → `VersionInfo` — full version metadata.
- `install(String versionId, Path gameDirectory[, Consumer<InstallProgress> listener])` → `Installation` — vanilla installation.
- `install(Loader, String minecraftVersion, String loaderVersion, Path gameDirectory[, listener])` → `Installation` — loader installation.
- `installOptiFine(OptiFineVersion, Path[, listener])` / `installOptiFine(String minecraftVersion, Path installerJar, Path gameDirectory[, listener])` → `Installation`.
- `installJdk()` / `installJdk(int majorVersion)` / `installJdkFor(String versionId)` → `Path` — Temurin JDK home.
- `loaderVersions(Loader, String minecraftVersion)` → `List<String>` — newest loader builds first.
- `modrinthProjects(String category)` → `List<ModrinthProject>`; `modrinthVersions(String projectSlug, String minecraftVersion)` → `List<ModrinthVersion>`; `installModrinth(String category, String projectSlug, String minecraftVersion, Path gameDirectory[, listener])` → `List<Path>`; `installModpack(String projectSlug, String minecraftVersion, Path gameDirectory[, listener[, boolean includeOptionalFiles]])` → `ModpackInstallation`.
- `curseForgeProjects(String category)` / `curseForgeFiles(String category, String projectSlug, String minecraftVersion)` / `installCurseForge(String category, String projectSlug, String minecraftVersion, Path gameDirectory[, listener])` → `List<Path>` (requires the API key constructor).
- `loginMicrosoft(String clientId, Consumer<MicrosoftLoginProgress> listener[, Path accountDirectory])` → `MicrosoftAccount`.

### `Installation`

- `version()` → `VersionInfo`
- `gameDirectory()` → `Path`
- `launch(LaunchOptions, String playerName)` → `Process` — offline mode
- `launch(LaunchOptions, MicrosoftAccount)` → `Process` — online mode

### `LaunchOptions`

Record components `javaExecutable`, `maxMemoryMiB`, `resolution` (`LaunchOptions.Resolution`), `extraJvmArguments`. Two constructors: `(javaExecutable, maxMemoryMiB)` and `(javaExecutable, maxMemoryMiB, resolution, extraJvmArguments)`.

### `VersionCatalog`

`latestRelease()`, `latestSnapshot()`, `versions()`, `require(id)` throws `IllegalArgumentException` for an unknown ID. Inner record `Version(id, type)`.

### `VersionInfo`

Record `VersionInfo(String id, String type, int javaMajorVersion)`.

### `Loader`

`FORGE`, `NEOFORGE`, `FABRIC`, `QUILT`, `LITELOADER`.

### `OptiFineVersion`

Record `OptiFineVersion(String minecraftVersion, String type, String patch, String filename, String forge)`; `boolean isPreview()`.

### Modrinth / CurseForge records

`ModrinthProject(id, slug, title, type)` — `ModrinthVersion(id, versionNumber, versionType, gameVersions, loaders, files)` — `ModrinthFile(filename, url, sha1, sha512, size, primary)`.

`CurseForgeProject(id, name, slug, gameId, classId)` — `CurseForgeFile(id, modId, fileName, releaseType, gameVersions, isAvailable, isServerPack, downloadUrl, sha1, md5, size)`.

### `MicrosoftAccount` / `MicrosoftLoginProgress`

`MicrosoftAccount.login(String clientId, Consumer<MicrosoftLoginProgress>)` → interactive browser sign-in (OAuth 2.0 + PKCE, loopback redirect).

`MicrosoftAccount.load(Path)` → restores a saved account; `refresh()` → returns a new account with fresh tokens; `save(Path)` → persists to disk.

Properties: `username()`, `uuid()`, `accessToken()`, `refreshToken()`, `xuid()`.

`MicrosoftLoginProgress` carries a `Stage` (`BROWSER_URL`, `WAITING_FOR_AUTHORIZATION`, `EXCHANGING_TOKENS`, `PROFILE`) and an optional authorization URL.

### `ModpackInstallation`

Record `ModpackInstallation(Installation installation, MrpackIndex index, List<Path> files)`.

### `InstallProgress`

Record `InstallProgress(int completed, int total, Path file, boolean downloaded)`.

## Error handling

| Method group | Throws |
|---|---|
| Downloads and installation (`install`, `installJdk*`, `loginMicrosoft`, …) | `IOException`, `InterruptedException` |
| Unknown version / loader / project IDs, invalid arguments | `IllegalArgumentException` |
| Launch failures (Java too old, bad metadata, cannot start) | `IOException` |

Downloads are retried up to three times on transient failures (`408`, `429`, `5xx`), redirect chains must stay on HTTPS (or loopback HTTP), and every file is verified by checksum and size before being used.

## Detailed reference

The complete, source-generated documentation — including every exception, internal helper and parameter contract — is at [javadoc.io](https://javadoc.io/doc/io.github.kotykua/litemc). The full public API surface of LiteMC is summarized above; every non-public class in the package is an implementation detail and can change between versions.
