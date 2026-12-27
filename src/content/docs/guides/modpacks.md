---
title: Install modpacks
description: Install Modrinth modpacks (.mrpack) with their Minecraft version, loader and files in one call.
---

A modpack is a whole instance: a Minecraft version, a loader, and dozens of files. With LiteMC it is one call.

## Install a modpack

```java
ModpackInstallation pack = launcher.installModpack("my-pack", "1.20.1",
        Path.of("instances", "my-pack"));
```

This:

1. finds the newest release of the project that ships an `.mrpack` file for the requested Minecraft version,
2. downloads and validates the pack archive (cached at `cache/modpacks/<versionId>/` and reused when it matches),
3. reads the pack index (`modrinth.index.json`),
4. **installs the client** for the Minecraft version the pack declares,
5. **installs the loader** the pack depends on (Forge, NeoForge, Fabric or Quilt — at most one),
6. downloads all pack files and deploys the pack's `overrides` into the game directory.

A progress listener can be passed:

```java
ModpackInstallation pack = launcher.installModpack("my-pack", "1.20.1",
        Path.of("instances", "my-pack"),
        progress -> System.out.printf("[%d/%d] %s%n",
                progress.completed(), progress.total(), progress.file()));
```

### Optional files

Some packs mark files as optional. By default they are installed; skip them with the last parameter:

```java
ModpackInstallation pack = launcher.installModpack("my-pack", "1.20.1", gameDir,
        progress -> {}, false); // includeOptionalFiles = false
```

## The result

`ModpackInstallation` bundles everything the pack produced:

```java
Installation game = pack.installation(); // the base client + loader — launch this
MrpackIndex index = pack.index();         // the pack metadata (name, version, dependencies)
List<Path> files = pack.files();          // paths of the deployed pack files
```

Launching is the same as always:

```java
Process process = pack.installation().launch(options, account);
```

## Where files land

| Pack content | Destination |
|---|---|
| The client, its libraries and assets | the shared cache |
| Loader libraries | the shared cache (isolated per loader version) |
| Pack files (mods, configs, …) | the game directory, at the paths declared in the index |
| `overrides/` from the archive | the game directory (excluding the `.shadow` directory) |

## Validation rules

LiteMC is strict about packs, and fails with an `IOException` when:

- no version of the project has an `.mrpack` file for the requested game version,
- the pack's `minecraft` dependency doesn't match the version you requested,
- the pack declares **more than one** loader dependency,
- a download host is not in Modrinth's allowed host list, or a file fails checksum verification.

:::tip[CurseForge modpacks]
CurseForge modpacks are installed with `installCurseForge("modpack", ...)` into `modpacks/` as raw files — LiteMC does not unpack CurseForge's proprietary pack format. For a fully automated instance, prefer Modrinth `.mrpack` packs.
:::
