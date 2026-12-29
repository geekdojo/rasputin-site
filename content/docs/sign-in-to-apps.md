---
title: "Sign in to apps with your Rasputin account"
description: "Let people sign in to Vaultwarden, Immich and Home Assistant with the Rasputin account they already have: who can sign in, what each app asks of you, and how far signing someone out reaches."
weight: 43
applies-to: "2026.12.1"
---

Use this page to let people sign in to Vaultwarden, Immich and Home Assistant with the Rasputin
account they already have, instead of a separate login in each app.

Before you start:

- A person signs in to these apps only while their `APPS & DEVICES` is User or
  Administrator. With None, the sign-in page tells them
  `Your account doesn't have access to apps yet. Ask an administrator.`
- Nobody can change their own app access (`You can't change your own app access.`). The
  first administrator already has Administrator.
- Vaultwarden signs a person in only once their email is confirmed. You confirm it in one of
  two places:
  - For someone still under `WAITING FOR ACCESS`, tick `This email address is theirs.` in
    `GIVE ACCESS` (see [Give someone access](/docs/give-someone-access/)).
  - For someone who already has access, open their row under `PEOPLE` in Settings →
    `ACCOUNTS`. Under `EMAIL`, their address shows `(NOT CONFIRMED)`. Press
    `THIS EMAIL ADDRESS IS THEIRS`.
- An app installed before this release has no `SIGN-IN` section until you upgrade it. See
  [Apps installed before this release](#apps-installed-before-this-release).

## Do this

1. **Set each person's `APPS & DEVICES` to User** in their row under `PEOPLE` in Settings →
   `ACCOUNTS`, and press `SAVE ACCESS`.
2. **Install the app** (see [Install an app](/docs/install-an-app/)). If it is already installed
   and its drawer offers `UPGRADE…`, press that.
3. **Open the app drawer** by clicking the app's name on the Apps page.
4. **Under `SIGN-IN`, turn the switch on** if it reads `Uses its own login`.
5. **Read the sentence under `TURN ON SIGN-IN`, then press `TURN ON`.**
6. **Do what the app's `FIRST RUN` note asks.** See
   [What each app asks of you](#what-each-app-asks-of-you).
7. **The person opens the app's address** (see
   [The two addresses](/docs/your-apps/#the-two-addresses)) and signs in with their Rasputin
   account.

## Details

### What each app asks of you

Each app's own steps are in its `FIRST RUN` note in the app drawer. This table says what that
note asks of you, and what Administrator gives the person inside the app.

| App | What you do in the app | What Administrator gives there |
| --- | --- | --- |
| Vaultwarden | Nothing to paste. Each person chooses a master password the first time they sign in. Their email must be confirmed, as in Before you start. | Nothing more than User. Vaultwarden's own admin page uses a separate token, which its `FIRST RUN` note describes. |
| Immich | Paste `ISSUER` and `CLIENT ID`, which the app drawer shows under `Paste these into this app's sign-in settings.`, into Immich's sign-in settings. Then turn Immich's own password login off. | Immich administrator, sent as `immich_role`. |
| Home Assistant | Install the add-on its `FIRST RUN` note names, then restart Home Assistant. Nothing needs pasting: the app drawer shows `ISSUER` and `CLIENT ID`, but they are already in place. The account you made during Home Assistant's own setup keeps its password. | Home Assistant administrator, sent as `roles`. |

### What signing someone out reaches

Removing a person's access stops their new sign-ins to these apps at once. A session they already
have in an app ends the way that app's row says:

| App | What signing out does | Not affected |
| --- | --- | --- |
| Immich | `Signing out ends its session now.` | API keys |
| Vaultwarden | `Signing out ends its session at its next refresh.` | API keys |
| Home Assistant | `Its own session continues until it ends there.` | Home Assistant passwords and long-lived access tokens |

The same lines appear in each app drawer under `SIGN-IN`, and in each person's `APPS` block in
their Profile and on "Your account" at `https://signin.<cluster-id>.internal/account`.
`<cluster-id>` is your cluster's own identifier.

A Bitwarden app that already has the vault can still open its saved copy with the master password
until it next syncs with Vaultwarden.

Three changes in a person's row under `PEOPLE` ask you to confirm with a sentence first:

- `SAVE ACCESS` with `APPS & DEVICES` set to None:
  `This removes the person's access to apps and devices and ends their Rasputin sessions.`
- `DISABLE`: `This turns the account off and ends the person's Rasputin sessions.`
- `DELETE`:
  `This deletes the account and ends the person's Rasputin sessions. Their data inside apps stays in those apps.`

Each of these sentences then names the apps that keep their own session, by the name each was
installed under. Of these three apps, that is Home Assistant only. With the name the install
form fills in, the sentence ends "home-assistant keeps its own session until it ends there."

### Apps installed before this release

An app installed before Rasputin could sign people in to it has no `SIGN-IN` section in the app
drawer. Press `UPGRADE…` in the app drawer to bring it.

After the upgrade, the app keeps its own login and the switch reads `Uses its own login`, so
nobody is moved over without you choosing it. Turning the switch on asks you to confirm:
`People whose Rasputin sign-in name or email matches an account already in this app will sign in as that account. Check that app's accounts first.`

An app you install new starts with sign-in on.

After this upgrade, each Bitwarden app already signed in to Vaultwarden asks to sign in once
more. Bitwarden apps are the phone, desktop and browser apps people use to open a Vaultwarden
vault.

### Vaultwarden with `LAN ACCESS` on

Vaultwarden's sign-in uses its address on the private network, the mesh (see
[What the mesh gives you](/docs/the-mesh/)). With `LAN ACCESS` on, its app drawer says:
`People can sign in to this app only from your private network, because its sign-in uses its private-network address.`

## Troubleshooting

**The app drawer has no `SIGN-IN`.**
The app was installed before this release. Press `UPGRADE…` in the app drawer.

**`Your account doesn't have access to apps yet. Ask an administrator.`**
The person's `APPS & DEVICES` is None. Set it to User in their row under `PEOPLE` in Settings →
`ACCOUNTS`, and press `SAVE ACCESS`.

**Vaultwarden won't sign someone in.**
Their email isn't confirmed yet.

- If they already have access, open their row under `PEOPLE` in Settings → `ACCOUNTS`. Under
  `EMAIL`, their address shows `(NOT CONFIRMED)`. Press `THIS EMAIL ADDRESS IS THEIRS`.
- If they are still under `WAITING FOR ACCESS`, tick `This email address is theirs.` in
  `GIVE ACCESS`.

**`This cluster's sign-in addresses are off, so there is no issuer to paste yet.`**
The control plane started without a usable cluster identifier, so it serves no sign-in
addresses and the app drawer has no `ISSUER` to show. That is a fault in the control plane's
setup, not a step you missed:
[open an issue](https://github.com/geekdojo/rasputin-control-plane/issues) with what you see.

**`Signing in to this app is paused while the cluster's secret store is unavailable.`**
The sign-in page shows this while the cluster's secret store is unavailable. Sign-in to the app
works again once the secret store is back, with nothing to change in the app.

**Immich or Home Assistant still shows only its own login.**
Do the step its `FIRST RUN` note asks for, as in
[What each app asks of you](#what-each-app-asks-of-you).

**Bitwarden apps ask to sign in again after the upgrade.**
This happens once, after Vaultwarden's upgrade. Sign in again.
