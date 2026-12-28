---
title: Install mods
description: Search and install Modrinth and CurseForge content — mods, resource packs, data packs, shaders and worlds — with LiteMC.
---

LiteMC talks to both major content platforms and puts each file into the right folder of your game directory automatically.

## Modrinth

No API key needed. Modrinth categorizes content into a few types:

| Category | Installed into |
|---|---|
| `mod` | `mods/` |
| `resourcepack` | `resourcepacks/` |
| `datapack` | `datapacks/` |
| `shader` | `shaderpacks/` |
| `modpack` | `modpacks/` (or the game directory when an `.mrpack` is installed — see [Modpacks](/guides/modpacks/)) |

### Browse and inspect

```java
// All projects of a category:
List<ModrinthProject> mods = launcher.modrinthProjects("mod");
// → id(), slug(), title(), type()

// Versions of a project that support a game version:
List<ModrinthVersion> versions = launcher.modrinthVersions("sodium", "1.20.1");
// → id(), versionNumber(), versionType(), gameVersions(), loaders(), files()
```

### Install

```java
List<Path> files = launcher.installModrinth("mod", "sodium", "1.20.1",
        Path.of("instances", "fabric"));
```

`installModrinth` picks the newest **release**-channel version (falling back to the first available version), downloads its files — verified by SHA-1 checksum (when provided) and size — and returns the installed paths. A progress listener can be added as the last argument:

```java
List<Path> files = launcher.installModrinth("mod", "sodium", "1.20.1", gameDir,
        progress -> System.out.println(progress.file()));
```

If no version of the project supports the requested game version, an `IOException` is thrown.

## CurseForge

CurseForge requires an API key from the [CurseForge developer console](https://console.curseforge.com/). Pass it when constructing the launcher:

```java
var launcher = new MinecraftLauncher(Path.of("launcher-data", "cache"), "YOUR_CURSEFORGE_API_KEY");
```

CurseForge organizes content by **class**:

| Class | Installed into |
|---|---|
| `mod` | `mods/` |
| `modpack` | `modpacks/` |
| `resourcepack` | `resourcepacks/` |
| `shader` | `shaderpacks/` |
| `world` | `worlds/` |
| `datapack` | `datapacks/` |

### Browse and inspect

```java
// Projects of a class:
List<CurseForgeProject> mods = launcher.curseForgeProjects("mod");

// Files of a project that support a game version:
List<CurseForgeFile> files = launcher.curseForgeFiles("mod", "jei", "1.20.1");
```

### Install

```java
List<Path> installed = launcher.installCurseForge("mod", "jei", "1.20.1",
        Path.of("instances", "forge"));
```

`installCurseForge` installs the newest **release**-type file that supports the game version. Files are verified by SHA-1 (or MD5 where SHA-1 is absent); server packs and files that do not support the requested game version are skipped.

## Which platform should I use?

- **Modrinth** — open API, no key, clean metadata; best for programmatic browsing.
- **CurseForge** — larger catalog, but requires a key and an internet-accessible API for every request.

Both return plain `List<Path>` results, so mixing them in one instance is fine:

```java
launcher.installModrinth("mod", "sodium", "1.20.1", gameDir);
launcher.installCurseForge("mod", "jei", "1.20.1", gameDir);
```
