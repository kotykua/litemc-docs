---
title: Launch options
description: Configure the Java executable, heap size, window resolution and extra JVM arguments when launching with LiteMC.
---

`LaunchOptions` describes how a Minecraft game process is started:

```java
public record LaunchOptions(Path javaExecutable,
                            int maxMemoryMiB,
                            Resolution resolution,
                            List<String> extraJvmArguments)
```

Every field is validated at construction time — invalid arguments fail immediately with `IllegalArgumentException`.

| Field | Meaning | Constraints |
|---|---|---|
| `javaExecutable` | Path to the Java `java` executable | must exist and be executable |
| `maxMemoryMiB` | Maximum heap (`-Xmx`) in MiB | must be positive |
| `resolution` | Optional window size (`--width`/`--height`) | width and height positive |
| `extraJvmArguments` | Additional JVM flags | passed through verbatim |

```java
var options = new LaunchOptions(
        Path.of("jdk", "bin", "java"),  // Windows: "jdk\\bin\\java.exe"
        4096,                           // max heap in MiB
        new LaunchOptions.Resolution(1280, 720),
        List.of("-XX:+UseZGC", "-Dfoo=bar"));
```

There's also a convenience constructor without resolution or extra flags:

```java
var options = new LaunchOptions(jdk.resolve("bin/java"), 2048);
```

## Passing options to a launch

```java
Process game = installation.launch(options, "Player");   // offline nickname
Process game = installation.launch(options, account);    // Microsoft account
```

## What LiteMC does with them

- The executable becomes the first word of the command line; `-Xmx<N>M` and your extra JVM arguments are added.
- For **modern** versions (structured `arguments` in the metadata), JVM arguments are resolved from the version metadata — your `-Djava.library.path` is not needed.
- For **legacy** versions, `-Djava.library.path=<natives>` and `-cp <classpath>` are added, and `resolution` adds `--width`/`--height` game arguments.
- Natives are extracted into a temporary directory under the cache directory's `natives/` root (`cache/natives/run-*`), used as `java.library.path`, and cleaned up automatically when the game process exits.
- `launcher_name` is fixed to `"LiteMC"` and `launcher_version` to `"1.0"` in launch variables.

## Errors at launch time

| Situation | Exception |
|---|---|
| Executable missing or not executable | `IOException` |
| Java older than `javaMajorVersion()` of the installed version | `IOException` |
| Launch arguments cannot be built from metadata | `IOException` |
| Nickname invalid (offline mode) | `IllegalArgumentException` |
