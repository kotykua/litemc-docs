---
title: Create your own launcher
description: Step-by-step tutorial for building your own Minecraft launcher on top of the LiteMC library.
---

This guide walks through creating a minimal, working Minecraft launcher in Java using LiteMC. By the end you will have a program that:

1. resolves a Minecraft version from Mojang's manifest,
2. downloads a matching Temurin JDK,
3. installs the client into an isolated game directory with progress reporting, and
4. launches the game with an offline nickname or a Microsoft account.

LiteMC is a **library**, not a finished launcher: it gives you the installation and launch machinery, and you provide the rest — UI, instance list, settings, whatever your launcher needs.

## Prerequisites

| | |
|---|---|
| **Java** | 17 or newer (the game's own Java is handled separately) |
| **Build tool** | Gradle or Maven |
| **OS** | Windows, macOS or Linux |
| **Network** | needed on first install; everything is cached afterwards |

## Step 1 — Add the dependency

LiteMC is on [Maven Central](https://central.sonatype.com/artifact/io.github.kotykua/litemc), so no extra repositories are needed. Use the [latest published version](https://central.sonatype.com/artifact/io.github.kotykua/litemc) in the snippets below.

```kotlin
// build.gradle.kts
repositories {
    mavenCentral()
}

dependencies {
    implementation("io.github.kotykua:litemc:<latest>")
}
```

```groovy
// build.gradle (Groovy DSL)
repositories {
    mavenCentral()
}

dependencies {
    implementation 'io.github.kotykua:litemc:<latest>'
}
```

```xml
<!-- pom.xml -->
<dependency>
    <groupId>io.github.kotykua</groupId>
    <artifactId>litemc</artifactId>
    <version><latest></version>
</dependency>
```

Gson is the only runtime dependency, pulled in transitively.

## Step 2 — Create the launcher instance

```java
import io.github.kotykua.litemc.MinecraftLauncher;

import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws Exception {
        var launcher = new MinecraftLauncher(Path.of("launcher-data", "cache"));
    }
}
```

The constructor takes a **cache directory**. This is where LiteMC stores the version manifest, version JSONs, libraries, assets, loader metadata, JDKs and saved accounts. Keep it **shared** between launcher runs — everything in it is content-addressed and reused, so a second instance of `1.20.1` in another game directory downloads almost nothing.

Game directories (where `saves/`, `options.txt` etc. live) are separate — you pass them per installation.

:::tip[CurseForge support]
If you plan to install CurseForge content, use the second constructor argument for your API key:

```java
var launcher = new MinecraftLauncher(
        Path.of("launcher-data", "cache"),
        "YOUR_CURSEFORGE_API_KEY"); // from console.curseforge.com
```
:::

All I/O methods throw `IOException` and `InterruptedException`, so `main` declares `throws Exception` throughout this guide.

## Step 3 — Resolve a version

```java
VersionInfo version = launcher.versionInfo(launcher.versions().latestRelease());
```

`versions()` fetches (and caches) Mojang's version manifest:

- `latestRelease()` / `latestSnapshot()` — convenience IDs for the newest versions,
- `versions()` — every known version, with `id()` and `type()`,
- `require(id)` — looks up one version or throws `IllegalArgumentException`.

`versionInfo(id)` loads the full version metadata and returns a [`VersionInfo`](/reference/api/): the ID, the type, and — importantly — `javaMajorVersion()`, the minimum Java version the game needs.

## Step 4 — Install a JDK for the version

```java
Path jdk = launcher.installJdkFor(version.id());
```

This downloads the latest **Eclipse Temurin** JDK of exactly the major version the game requires (from the Adoptium API) into `cache/jdks/temurin-<version>/`. It is downloaded only once — later calls return immediately.

See [JDKs](/guides/jdks/) for installing a specific Java version instead.

:::note
On Linux and macOS, extracting `.tar.gz` JDK archives requires the `tar` utility to be on the `PATH`.
:::

## Step 5 — Install the client

```java
var installation = launcher.install(version.id(),
        Path.of("instances", "vanilla"),
        progress -> System.out.printf("%d/%d %s%n",
                progress.completed(), progress.total(), progress.file()));
```

This downloads the client JAR, libraries, natives, the asset index and all assets — 16 files in parallel, each verified by checksum and size — into the cache, and prepares the game directory. The listener receives an `InstallProgress` for every file; `downloaded()` tells you whether the file was actually fetched or already present.

If you don't need progress, omit the listener:

```java
var installation = launcher.install("1.20.1", Path.of("instances", "vanilla"));
```

The result is an [`Installation`](/reference/api/) — a prepared client bound to its game directory, ready to launch any number of times.

## Step 6 — Launch the game

Offline, with a nickname:

```java
var options = new LaunchOptions(jdk.resolve("bin/java"), 2048); // executable, max heap in MiB
Process game = installation.launch(options, "Player");
```

Online, with a Microsoft account (see [Accounts](/guides/accounts/)):

```java
var account = launcher.loginMicrosoft("YOUR_AZURE_CLIENT_ID", progress -> {});
Process game = installation.launch(options, account);
```

Launching checks that the Java executable exists and is **new enough** for the version, extracts natives into a temporary directory, builds the full command line (classpath, JVM and game arguments from the version metadata) and starts the process with its working directory set to the game directory.

:::caution[Drain the output]
`launch()` merges stderr into stdout. Read `game.getInputStream()` while the game runs, or the process can block when its output buffer fills:

```java
game.getInputStream().transferTo(System.out);
System.out.println("Exit code: " + game.waitFor());
```
:::

## The complete program

```java
import io.github.kotykua.litemc.LaunchOptions;
import io.github.kotykua.litemc.MinecraftLauncher;
import io.github.kotykua.litemc.VersionInfo;

import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws Exception {
        // Shared cache: metadata, libraries, assets, loaders and JDKs
        // are reused between launcher runs.
        var launcher = new MinecraftLauncher(Path.of("launcher-data", "cache"));

        // Pick the latest release — nothing is downloaded yet.
        VersionInfo version = launcher.versionInfo(launcher.versions().latestRelease());

        // Install the exact Temurin JDK this Minecraft version requires.
        Path jdk = launcher.installJdkFor(version.id());

        // Install the client into its own game directory, with per-file progress.
        var installation = launcher.install(version.id(), Path.of("instances", "vanilla"),
                progress -> System.out.printf("%d/%d %s%n",
                        progress.completed(), progress.total(), progress.file()));

        // Launch with an offline nickname (1–16 printable ASCII characters, no spaces).
        var options = new LaunchOptions(jdk.resolve("bin/java"), 2048);
        Process game = installation.launch(options, "Player");

        // stderr is merged into stdout — drain it while the game runs.
        game.getInputStream().transferTo(System.out);
        System.out.println("Exit code: " + game.waitFor());
    }
}
```

:::note[Windows]
On Windows, use `jdk.resolve("bin/java.exe")` instead of `bin/java`.
:::

## Where to go next

- [Install loaders](/guides/install-loaders/) — turn this into a Forge/Fabric/OptiFine launcher.
- [Install mods](/guides/install-mods/) — add Modrinth and CurseForge content.
- [Install modpacks](/guides/modpacks/) — install whole `.mrpack` modpacks in one call.
- [Accounts](/guides/accounts/) — real Microsoft sign-in instead of a nickname.
- [Launch options](/guides/launch-options/) — heap size, window resolution, extra JVM flags.
