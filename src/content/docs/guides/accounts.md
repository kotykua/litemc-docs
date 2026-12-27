---
title: Accounts (Microsoft)
description: Sign in with a Microsoft account in your launcher — browser-based OAuth 2.0 with PKCE, saved accounts and token refresh.
---

LiteMC supports two launch modes:

- **offline** — any nickname, no servers involved,
- **online** — a real Microsoft (Xbox) account.

## Offline nicknames

```java
Process game = installation.launch(options, "Player");
```

The nickname must be **1–16 printable ASCII characters without spaces**; anything else throws `IllegalArgumentException`. The offline UUID is derived deterministically from the nickname, so a player keeps their identity across launches.

## Microsoft sign-in

Signing in opens the user's browser, waits for the OAuth 2.0 redirect (with PKCE, on a loopback receiver), exchanges the authorization code through Xbox Live (XBL, XSTS) for a Minecraft access token, and fetches the profile. LiteMC drives the whole flow:

```java
var account = launcher.loginMicrosoft("YOUR_AZURE_CLIENT_ID", progress -> {
    if (progress.stage() == MicrosoftLoginProgress.Stage.BROWSER_URL) {
        System.out.println("Open: " + progress.url());
    }
});
```

`clientId` is the application (public client) ID of an Azure app you registered. The listener observes the flow through `MicrosoftLoginProgress`:

| Stage | Meaning |
|---|---|
| `BROWSER_URL` | The system browser has opened with the authorization page; `url()` is the page |
| `WAITING_FOR_AUTHORIZATION` | The user is completing authorization in the browser |
| `EXCHANGING_TOKENS` | Microsoft tokens are exchanged for Minecraft tokens |
| `PROFILE` | The Minecraft profile is being fetched |

The browser part times out after **5 minutes** by default; the whole flow is interactive and blocking.

`loginMicrosoft` saves the account to `cache/accounts/microsoft/<uuid>.json` automatically (owner-only permissions on POSIX). To store accounts somewhere else, use the overload with an explicit directory:

```java
var account = launcher.loginMicrosoft("YOUR_AZURE_CLIENT_ID",
        Path.of("launcher-data", "accounts"), progress -> {});
```

## Launching with an account

```java
Process game = installation.launch(options, account);
```

The account fills in the online-mode launch variables: player name, UUID, access token, XUID and user type.

## Restoring and refreshing

Minecraft access tokens expire after ~24 hours. Restore a saved account and refresh it before launching:

```java
var saved = MicrosoftAccount.load(Path.of("launcher-data", "cache",
        "accounts", "microsoft", "<uuid>.json"));

var fresh = saved.refresh(); // returns a new account; the old one is unchanged
fresh.save(Path.of("launcher-data", "cache", "accounts", "microsoft",
        fresh.uuid() + ".json"));

Process game = installation.launch(options, fresh);
```

A typical launcher flow:

```java
MicrosoftAccount account = null;
Path file = accountsDir.resolve(uuidFromSettings + ".json");
if (Files.isRegularFile(file)) {
    account = MicrosoftAccount.load(file).refresh(); // may throw if the refresh token was revoked
    account.save(file);
} else {
    account = launcher.loginMicrosoft(clientId, listener); // interactive
}
```

:::caution[Handle login failures]
`loginMicrosoft` and `refresh()` throw `IOException` on any failure — user cancelled, network down, or the refresh token revoked. Catch it, surface it in your UI, and offer the user a fresh sign-in.
:::
