---
title: Install loaders
description: Install Forge, NeoForge, Fabric, Quilt, LiteLoader and OptiFine with LiteMC.
---

LiteMC installs five mod loaders and OptiFine, each through its official metadata API or installer.

## Supported loaders

The `Loader` enum identifies them:

```java
public enum Loader { FORGE, NEOFORGE, FABRIC, QUILT, LITELOADER }
```

## List loader builds

```java
List<String> builds = launcher.loaderVersions(Loader.FABRIC, "1.20.1");
// → newest first, e.g. ["0.16.9", "0.16.8", ...]
```

Where the lists come from:

| Loader | Source |
|---|---|
| Fabric | `meta.fabricmc.net` loader versions |
| Quilt | `meta.quiltmc.org` loader versions |
| Forge | `maven.minecraftforge.net` `maven-metadata.xml` |
| NeoForge | `maven.neoforged.net` `maven-metadata.xml` |
| LiteLoader | `dl.liteloader.com` version catalog |

Responses are cached in `cache/metadata/` and reused when the network fails.

## Install a loader

```java
var fabric = launcher.install(
        Loader.FABRIC,          // the loader
        "1.20.1",               // the Minecraft version
        builds.get(0),          // the loader version
        Path.of("instances", "fabric"));
```

The method returns a normal [`Installation`](/reference/api/) — launch it exactly like a vanilla one. A progress listener can be passed as the last argument.

How each loader is handled:

- **Fabric, Quilt, LiteLoader** — the loader's profile is fetched and merged into the vanilla version metadata: loader libraries replace vanilla ones with the same Maven coordinate, and JVM/game arguments are appended.
- **Forge, NeoForge** — the official installer JAR is downloaded and run **headlessly** in an isolated directory under `cache/loaders/<loader>/<mc>/<version>/`. Its generated libraries never pollute the vanilla ones. If the installer's output is missing, it is automatically re-run in repair mode.

:::note[Forge/NeoForge take time]
Running a Forge or NeoForge installer downloads and processes many libraries; expect the first install of a build to take noticeably longer than Fabric. Later installs reuse the cached result.
:::

## OptiFine

OptiFine has no official API, so LiteMC reads builds from the BMCLAPI mirror and verifies every installer against the server's checksum header and the presence of `optifine/Installer.class` inside the JAR.

### From the catalog

```java
// All builds for a Minecraft version — skip previews:
var build = launcher.optiFineVersions("1.20.1").stream()
        .filter(v -> !v.isPreview())
        .findFirst()
        .orElseThrow();

var optifine = launcher.installOptiFine(build, Path.of("instances", "optifine"));
```

`optiFineVersions()` lists all builds; each entry is an `OptiFineVersion` with `minecraftVersion()`, `type()`, `patch()` and `isPreview()`.

### From a local installer JAR

```java
var local = launcher.installOptiFine("1.20.1",
        Path.of("downloads", "OptiFine 1.20.1.jar"), // installer you downloaded yourself
        Path.of("instances", "optifine"));
```

The installer runs headlessly in `cache/loaders/optifine/<mc>/<hash>/`, keyed by the SHA-256 of the installer JAR, so different installers never collide.

## Chain loaders and content

Loader installations are ordinary installations — install mods into the same game directory afterwards (see [Install mods](/guides/install-mods/)) and launch:

```java
var installation = launcher.install(Loader.FORGE, "1.20.1", forgeVersion, gameDir);
launcher.installModrinth("mod", "jei", "1.20.1", gameDir);

Process game = installation.launch(options, "Player");
```
