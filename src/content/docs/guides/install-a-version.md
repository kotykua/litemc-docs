---
title: Install a version
description: Browse Mojang's version catalog and install a vanilla client into a game directory with LiteMC.
---

Every launcher starts with the same question: *which version, and where does it go?* LiteMC separates the two — the version catalog comes from Mojang's manifest, and each installation lands in its own game directory.

## The version catalog

```java
VersionCatalog catalog = launcher.versions();
```

`versions()` returns a [`VersionCatalog`](/reference/api/):

```java
String latestRelease  = catalog.latestRelease();   // e.g. "1.21.4"
String latestSnapshot = catalog.latestSnapshot();
VersionCatalog.Version v = catalog.require("1.20.1"); // id() and type()
List<VersionCatalog.Version> all = catalog.versions(); // every known version
```

The manifest is fetched from `piston-meta.mojang.com` and cached in the cache directory. If the network is unavailable, the cached manifest is used as a fallback.

## Version info

```java
VersionInfo info = launcher.versionInfo("1.20.1");
// info.id(), info.type(), info.javaMajorVersion()
```

`versionInfo` loads the version's own JSON and tells you:

| Field | Meaning |
|---|---|
| `id()` | The version ID, e.g. `1.20.1` |
| `type()` | `release`, `snapshot`, `old_beta` or `old_alpha` |
| `javaMajorVersion()` | Minimum Java major version required to run it |

Use `javaMajorVersion()` to pick or install a JDK (see [JDKs](/guides/jdks/)).

:::note[Standalone versions only]
LiteMC supports standalone vanilla versions. Modded versions are created through loaders instead — see [Install loaders](/guides/install-loaders/).
:::

## Installing

```java
Installation installation = launcher.install("1.20.1", Path.of("instances", "vanilla"));
```

With progress:

```java
Installation installation = launcher.install("1.20.1", Path.of("instances", "vanilla"),
        progress -> {
            if (progress.downloaded()) {
                System.out.printf("[%d/%d] %s%n",
                        progress.completed(), progress.total(), progress.file());
            }
        });
```

The `InstallProgress` listener fires once per processed file with:

- `completed()` / `total()` — 1-based position and total number of files,
- `file()` — the path of the file,
- `downloaded()` — `false` when the file was already in the cache.

### What happens during an install

1. The version JSON is downloaded and validated (its ID must match, and it must be standalone).
2. Libraries are collected and filtered for the current platform (`windows`, `osx` or `linux`, including architecture rules from the metadata).
3. The client JAR, logging config, asset index and all asset objects are queued as downloads.
4. All files are downloaded — up to 16 in parallel — each verified by SHA-1 checksum and size, and moved into place atomically.
5. Assets are mirrored into the layout the game expects (`virtual/` or `resources/` for legacy versions).
6. The result is an `Installation` bound to the game directory.

Re-running `install` for the same version and directory is cheap: verified files are never re-downloaded.

## Multiple instances

Each installation lives in its own game directory, so several instances can coexist:

```java
var vanilla = launcher.install("1.20.1", Path.of("instances", "vanilla"));
var testing = launcher.install("1.21.4", Path.of("instances", "testing"));
```

Because libraries, assets and the client JAR are shared through the cache, the second installation downloads only what the first didn't already fetch (the new client JAR, its asset index entries, and so on).

## Errors

| Situation | Exception |
|---|---|
| Unknown version ID | `IllegalArgumentException` |
| Missing/corrupt metadata, download failures | `IOException` |
| Thread interrupted | `InterruptedException` |
| Conflicting metadata for the same file | `IOException` |
