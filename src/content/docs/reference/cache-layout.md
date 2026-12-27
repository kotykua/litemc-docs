---
title: Cache layout
description: What LiteMC stores in the cache directory and where each kind of file goes.
---

The cache directory you pass to `new MinecraftLauncher(Path.of("...", "cache"))` is the heart of a LiteMC-based launcher: version metadata, libraries, assets, loaders, JDKs and account data all live there. Content is verified by checksum and reused automatically — the second installation of a version downloads only what's new.

Recommended layout:

```
launcher-data/
├── cache/                ← shared by all instances
│   ├── version-manifest-v2.json
│   ├── versions/
│   │   └── 1.20.1/
│   │       ├── 1.20.1.json        ← version metadata
│   │       └── 1.20.1.jar         ← client JAR
│   ├── libraries/               ← Maven layout; per-platform filtering
│   ├── assets/
│   │   ├── indexes/             ← asset index JSON files
│   │   ├── objects/xx/<hash>    ← asset objects
│   │   ├── log_configs/         ← logging configuration files
│   │   └── virtual/             ← virtual assets for modern versions
│   ├── loaders/
│   │   ├── forge/1.20.1/<ver>/  ← Forge/NeoForge installers (isolated)
│   │   ├── fabric/...
│   │   ├── quilt/...
│   │   ├── liteloader/...
│   │   └── optifine/<mc>/<hash>/← OptiFine installer JARs
│   ├── jdks/
│   │   └── temurin-17/
│   │       ├── .installed       ← marker: JDK is complete
│   │       └── bin/java ...
│   ├── modpacks/<versionId>/    ← cached .mrpack archives
│   ├── installers/              ← loader installer JARs in transit
│   ├── metadata/                ← loader + manifest metadata cache
│   └── accounts/
│       └── microsoft/<uuid>.json ← saved Microsoft accounts
├── instances/              ← your game directories, one per instance
│   ├── vanilla/
│   │   ├── saves/
│   │   ├── options.txt
│   │   └── ...
│   └── fabric/
└── ...
```

### What each directory means

| Directory | Contents |
|---|---|
| `versions/` | Version JSON files and client JARs, keyed by version ID |
| `libraries/` | All Maven dependencies of installed versions |
| `assets/indexes/` | Asset index JSON per version |
| `assets/objects/` | Asset blobs stored by the first two chars of their SHA-1 |
| `assets/log_configs/` | Per-version logging configuration |
| `loaders/` | Loader metadata and installer JARs, isolated per loader and version |
| `jdks/` | Installed Temurin JDKs (`temurin-<major>`) |
| `modpacks/` | Cached `.mrpack` archives — reused when checksum matches |
| `installers/` | Installer JARs being prepared for Forge/NeoForge/OptiFine |
| `metadata/` | Cached loader catalogs and the Mojang manifest |
| `accounts/microsoft/` | Saved Microsoft accounts, one JSON per UUID |

### Game directories

The directories under `instances/` above are your game directories — you choose where they go, one per instance. Each `Installation` owns exactly one game directory; its libraries, assets and client JAR live in the shared cache, while `saves/`, `options.txt`, `mods/` etc. live in the game directory.

**Never** put user content (mods, configs, saves) into the cache — LiteMC may delete or replace cache files during installation or cleanup.
