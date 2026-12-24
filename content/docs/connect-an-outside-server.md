---
title: "Connect an outside server to Rasputin sign-in"
description: "Let people sign in to a server or network device you run yourself, outside the catalog, with their Rasputin account over OIDC or SAML: what the server needs, what Rasputin sends it, and which addresses it refuses."
weight: 44
applies-to: "2026.12.0"
---

Use this page to let people sign in to a server you run yourself, one that isn't from the
catalog, with their Rasputin account. It also covers a network device, such as a firewall's web
page, that signs in by SAML. OIDC and SAML are the two sign-in standards such servers use, and
the server's own docs say which one it takes.

Before you start:

- The server must trust this system's certificate. Step 3 downloads it.
- Under *Join my existing network*, the server must also reach the sign-in address. See
  [What the server needs, by network mode](#what-the-server-needs-by-network-mode).
- Under *Give Rasputin its own protected network to learn on*, a server on your main network
  can't reach sign-in yet. Only a server on the protected network can.
- People sign in at a server only while their `APPS & DEVICES` is User or Administrator.
  You set it in their row under `PEOPLE` in Settings → `ACCOUNTS`.
- People sign in at a network device only with gear access Read-only. That choice shows only
  while `Enable RADIUS` is on. See
  [Give people network access](/docs/set-up-radius/#give-people-network-access).

## Do this

1. **Open Settings → `ACCOUNTS` → `APPS`.**
2. **Under `SIGN-IN ADDRESSES`, do what the line for your network mode says.**
3. **Press `DOWNLOAD THIS SYSTEM'S CERTIFICATE`** and install it on the server, as the server's
   own docs say.
4. **Press `ADD AN OUTSIDE APP`**, and under `What is it?` choose `A server or app`.
5. **Fill in `NAME`.**
6. **Under `ACCESS COMES FROM`, choose `A role` or `Group names`.** See
   [What Rasputin sends the server](#what-rasputin-sends-the-server).
7. **Under `HOW IT PROVES ITSELF`, choose `PKCE`** if the server supports it.
8. **Otherwise choose `A client secret` and press `GENERATE AND COPY`.**
9. **Enter the server's return addresses under `SIGN-IN RETURN ADDRESSES, ONE PER LINE`**, from
   the server's own docs.
10. **Press `ADD`.**
11. **Copy the client id**, which reads `ext-` and a number, from the server's row under
    `OUTSIDE APPS AND DEVICES`.
12. **In the server, enter the `ISSUER` (or `DISCOVERY`), the client id and any secret.**
13. **If you chose `Group names`, open each group under `GROUPS`**, tick the server under
    `APPS THAT RECEIVE THIS GROUP`, and press `SAVE APPS`.
14. **In the server, map what Rasputin sends to the server's own roles.**

## Details

### What the server needs, by network mode

The line under `SIGN-IN ADDRESSES` depends on the network mode you picked at first-run setup.
`<cluster-id>` is your cluster's own identifier.

| Network mode | The line |
| --- | --- |
| *Rasputin runs my internet connection* | `Outside servers must trust this system's certificate: install it on the server.` |
| *Join my existing network* | `Outside servers must trust this system's certificate, and reach the sign-in address: add one router setting that sends` `<cluster-id>.internal` `names to this system, or join the server to the private network.` |
| *Give Rasputin its own protected network to learn on* | `Outside servers on the protected segment must trust this system's certificate. A server on your main network can't reach Rasputin sign-in yet.` |
| Not set | `This system's network mode isn't set, so what an outside server needs can't be stated yet.` |

For the router setting under *Join my existing network*, see [Network DNS](/docs/settings/#network-dns).

Below the line, the tab also says:
`Unraid can't use Rasputin sign-in yet: it has no lasting way to trust this system's certificate.`

`ISSUER` reads `https://signin.<cluster-id>.internal/realms/rasputin`. `DISCOVERY` is the same
address followed by `/.well-known/openid-configuration`. A server that asks for a discovery
address takes `DISCOVERY`; one that asks for an issuer takes `ISSUER`.

### What Rasputin sends the server

What a person can do on the server is up to the server. Rasputin decides only who is let in, and
sends the server one of these:

- **`A role`** sends the claim `rasputin_app_role`, which reads `user` or `admin`, from the
  person's `APPS & DEVICES`.
- **`Group names`** sends the claim `groups`, holding the names of the person's groups that list
  this server (step 13). It sends no role claim.
- **A server that signs in by SAML** is added with `ADVANCED` → `It signs in by SAML`, which
  then asks for the same three fields as a network device (below). It gets
  `rasputin_app_role` under the attribute you name in `ROLE ATTRIBUTE NAME (OPTIONAL)`, and
  nothing when you name none.

### A network device that signs in by SAML

To add a network device, choose `A network device` under `What is it?`. The dialog says
`A network device signs in by SAML.` and asks for `ENTITY ID`,
`SIGN-IN RETURN ADDRESSES (ACS), ONE PER LINE` and `ROLE ATTRIBUTE NAME (OPTIONAL)`, from the
device's own docs.

- The device reads `SAML METADATA`, or uses `SAML SIGN-IN` with the certificate from
  `DOWNLOAD THE SIGNING CERTIFICATE`. Both are under `SIGN-IN ADDRESSES`.
- Only people with gear access Read-only are let in. You give it in a person's `NETWORK`, which
  shows only while `Enable RADIUS` is on. Turning RADIUS on changes nothing on your network until
  you point gear at it.
- When you name a role attribute, it carries the person's network access: `gear-read`, plus
  `join` when they hold it. Map `gear-read` to read-only in the device.
- With no role attribute named, the sign-in carries no network access.
- The entity ID can't be changed once the device is added.

### Addresses Rasputin refuses

Each return address must be exact and start with `https://`. The two exceptions are declared
under `ADVANCED`: `It signs in at this computer's own address (http://127.0.0.1)`, and a scheme
of the app's own in `ITS OWN ADDRESS SCHEME (OPTIONAL)`. A wildcard is refused:
`Each address must be exact, so it can't hold a *.`

A refused address comes back as `invalid_client_address`, with a sentence that names the field.
The dialog shows that sentence beside the field.

### The signing key

`REPLACE AFTER A COMPROMISE…` under `SIGNING KEY` replaces the key Rasputin signs SAML sign-ins
with, and it can't be undone. Afterwards every SAML device must import the new certificate, under
the line `Import the signing certificate into each device below.` Press
`I UPDATED THIS DEVICE` for each one once you have.

## Troubleshooting

**The server says `Your account doesn't have access to apps yet. Ask an administrator.`**
The person's `APPS & DEVICES` is None. Set it to User in their row under `PEOPLE` in Settings →
`ACCOUNTS`.

**A device says `Your account doesn't have access to network devices. Ask an administrator.`**
The person has no gear access. Give them Read-only, which needs `Enable RADIUS` on. See
[Give people network access](/docs/set-up-radius/#give-people-network-access).

**The server gets no group names.**
No group lists the server yet. Do step 13 for each group whose names it should get.

**A sentence appears beside an address.**
The address was refused. See [Addresses Rasputin refuses](#addresses-rasputin-refuses).

**`Rasputin can't read this app's settings, so it can't sign people in. Remove it and add it again.`**
Press `REMOVE` on its row, then add it again from step 4.

**`An entity ID can't be changed. Remove the device and add it again.`**
Remove the device and add it again with the new entity ID.

**`Another app or device already uses that entity ID.`**
Each device needs its own entity ID. Check the one in the device's own settings.

**`An app that signs in over SAML gets a role, not group names.`**
A SAML server can't use `Group names`. Untick `It signs in by SAML`, set `ACCESS COMES FROM` to
`A role`, then tick `It signs in by SAML` again.
