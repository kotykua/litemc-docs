---
title: JDKs
description: Install Eclipse Temurin JDKs through the Adoptium API with LiteMC.
---

Minecraft versions pin a minimum Java version — anything from Java 8 for old releases to Java 21+ for the newest. LiteMC can fetch the right JDK for you: the latest **Eclipse Temurin** build of a given major version, through the [Adoptium](https://adoptium.net/) API.

## Install the JDK a version needs

The simplest and recommended way:

```java
Path jdk = launcher.installJdkFor("1.21.4");
```

This reads the version's metadata (`versionInfo("1.21.4").javaMajorVersion()`) and installs a matching JDK — you never hard-code a Java version.

## Install a specific major version

```java
Path jdk17 = launcher.installJdk();   // latest Temurin 17 — the default
Path jdk21 = launcher.installJdk(21); // any major version, e.g. 21
```

## Where JDKs live

JDKs are installed into the cache at:

```
cache/jdks/temurin-<version>/
├── .installed      ← marker file: present means the JDK is complete
├── bin/
│   └── java
├── lib/
└── ...
```

- The archive is downloaded and verified by its SHA-256 checksum.
- A marker file (`.installed`) makes later calls return immediately — JDKs are downloaded **once**.
- If extraction fails midway, the partial installation is removed so the next call starts clean.
- The top-level directory of the archive is stripped, so `jdk/bin/java` is directly usable.

Point your launch options at the executable:

```java
var options = new LaunchOptions(jdk.resolve("bin/java"), 2048);
// Windows: jdk.resolve("bin/java.exe")
```

## Platform notes

| OS | Archive | Notes |
|---|---|---|
| Windows | `.zip` | Extracted in pure Java |
| Linux, macOS | `.tar.gz` | Requires the `tar` utility on the `PATH` |

The architecture of the current platform is detected automatically (`x64`, `x32`, `aarch64`).

## Using an existing Java installation

You don't have to use LiteMC's JDKs. Any Java executable works — pass it in `LaunchOptions`:

```java
var options = new LaunchOptions(Path.of("/usr/lib/jvm/java-21/bin/java"), 4096);
```

At launch, LiteMC probes the executable's version (first via the installation's `release` file, then by running `java -version`) and **fails fast** if it is older than the major version the game requires — no cryptic game crashes from a too-old JVM.
