---
title: "Give someone access"
description: "Let another person in: they create an account on your home network, you choose their Rasputin roles, and they make their own recovery codes. What each role can do, and what the person drawer changes."
weight: 13
applies-to: "2026.12.1"
---

Use this page to let someone else use your cluster. They create their own account, and an
administrator decides what it can do.

Before you start: **anyone on your home network can create an account**, and a new account
can't use anything until an administrator gives it access. Creating an account works only on
your home network.

## Do this

1. **The person opens `<cluster-id>.local` on your home network and presses `CREATE ACCOUNT`**,
   then chooses a sign-in name and password on the sign-in page. `<cluster-id>` is your
   cluster's own identifier.
2. **You open Settings → `ACCOUNTS`.** Their account appears under `WAITING FOR ACCESS`.
3. **Press `GIVE ACCESS` on their row.**
4. **Tick `This email address is theirs.` only if you know it is.** It is there only when the
   account gave an email address you haven't confirmed.
5. **Choose their `APPS & DEVICES` level, then tick their `RASPUTIN ROLES`** (see
   [What each role can do](#what-each-role-can-do)). The default level, User, lets them sign
   in to apps and put their own devices on the mesh, which reaches every node, approved
   subnet and device on it ([What joining grants](/docs/add-a-device-to-the-mesh/#what-joining-grants)).
   While RADIUS is on, the dialog also shows a `NETWORK` block with `Join the network` ticked
   (see [Set up RADIUS](/docs/set-up-radius/)).
6. **Press `GIVE ACCESS`.** If Rasputin asks you to sign in again, do; the change goes
   through once you have.
7. **The person makes recovery codes** with `MAKE NEW CODES` in their Profile, and keeps them
   in a password manager or on paper.

## Details

### What each role can do

`RASPUTIN ROLES` decides what the person can do in Rasputin's own web interface. It has a
checkbox for each role, with the role's note. Tick none, one or several: the person can do
what any of their roles allows. With none ticked, they have no role of their own, but a group
they are in can still give them one (see
[Give access through a group](/docs/give-access-through-a-group/)). The built-in roles are:

| Role | Its note |
| --- | --- |
| Administrator | `Changes anything, including accounts.` |
| Operator | `Deploys and updates catalog apps, sets their secrets and runs system updates; sees the rest.` |
| Viewer | `Sees the cluster, changes nothing.` |

Any custom role you have made is in the same list. See
[Make a custom role](/docs/make-a-custom-role/), and
[Roles built from operations](/learn/roles/beginner/) for how roles add up.

**A role that can open the serial console gives root on nodes a BMC backend covers.** Of the
built-in roles, only Administrator can open it, and a custom role can be given it too. With a
BMC backend set up (Settings → NODE ACCESS → BMC), the serial console reaches root on every
node it covers. See [Open a serial console](/docs/open-a-serial-console/).

A person also holds the roles of every group they are in, and can do what any of their own or
their groups' roles allows. See [Give access through a group](/docs/give-access-through-a-group/).

A person with no role and `APPS & DEVICES` set to None signs in and sees "Your account is
ready, but an administrator hasn't given you access yet…" on their Profile, where they can
still set up how they sign in.

**`ROLE STARTS AT NEXT SIGN-IN`.** If the person still has a step of their own to finish at
their next sign-in, such as choosing a new password, a privileged choice waits until they
finish it: Operator, Administrator, a custom role with an operation marked
`Gives administrator-level power`, or the apps level Administrator. Their row shows
`ROLE STARTS AT NEXT SIGN-IN` until then. The wait applies to the roles you tick here, their
own; a role a group gives them starts at once.

**`APPS & DEVICES`** is separate from the roles, and no role changes it. It has three
choices:

- None: `No apps or devices.`
- User, the default: `Signs in to apps and adds their own devices to your private network.`
- Administrator: `Also an administrator inside apps.`

With User or Administrator, the person signs in with their Rasputin account to the apps that
use it (see [Sign in to apps](/docs/sign-in-to-apps/)) and to outside servers you connect
(see [Connect an outside server](/docs/connect-an-outside-server/)). They can also add their
own devices to the mesh by signing in on them (see
[Add a device to the mesh](/docs/add-a-device-to-the-mesh/)). Setting it back to None stops
their sign-ins to apps and signs those devices out.

**Email.** `This email address is theirs.` appears only for an account that gave an email
address you haven't confirmed. Apps receive the address only once it is ticked, and it isn't
needed to give access. Rasputin itself sends no email.

### Changing someone's access later

Press a person's name under `PEOPLE` to open their drawer. Each change below is its own
action, and the destructive ones ask you to confirm first:

- `SAVE ACCESS` saves changed roles or a changed apps level.
- `RESET PASSWORD` sets a temporary password you type. Tell it to them in person. It replaces
  their password and signs them out everywhere, and never changes their roles. See
  [Forgot your password](/docs/forgot-your-password/).
- `REMOVE SECOND STEPS` removes their second steps, for someone who has lost the device
  that held one. Their password keeps working.
- `UNLOCK` appears on an account locked after too many failed sign-ins.
- `SIGN OUT EVERYWHERE` ends every sign-in they have.
- `DISABLE` turns the account off without deleting it; `ENABLE` turns it back on.
- `DELETE` removes the account.

On a sign-up you don't want, press `DECLINE…` under `WAITING FOR ACCESS` instead.

Under `RASPUTIN ROLES`, the drawer says which roles the person's groups give them, in a line
that reads `Their groups give them` … `(from` … `)`. Its `GROUPS` section lists each group they
are in, with that group's roles.

**Your own account.** You can take a role away from yourself, but not give yourself one: in
your own drawer a role you don't hold can't be ticked, and the drawer says
`You can't give yourself access. Ask another administrator.` Taking a role away applies at
once, and only another administrator can give it back. Four changes can't be made to your own
account, so an administrator can't lock themselves out by accident:
`You can't disable your own account.`, `You can't delete your own account.`,
`You can't change your own app access.` and `You can't remove your own second steps here.`
Another administrator can make those changes. No change, to your own account or anyone's, may
leave the cluster with nobody holding Administrator:
`This would leave nobody with the Administrator role. Give it to someone else first.`

### The sign-in rules

The `SIGN-IN POLICY` tab lists the rules Rasputin enforces: the second step, the password
rule, how failed sign-ins are handled, new accounts, where accounts work, and sessions. It
says:
`For information only. Rasputin sets these sign-in rules, and they can't be changed. The one setting here is Enable RADIUS, below them.`
The one rule a person sets is their own: `REQUIRE A SECOND STEP` in their Profile.

Below the rules, `Enable RADIUS` is a switch, off by default. Turning it on lets Wi-Fi and
network gear sign in with Rasputin accounts. Turning it off shows a warning first, and goes
through when you press `CONFIRM`. See [Set up RADIUS](/docs/set-up-radius/).

### Claims

The `CLAIMS` tab holds details you can attach to people for apps to read. Apps can sign people
in, but none can receive claims yet, and the tab says `No app can receive claims yet.`

### Groups

Once a group exists, `GIVE ACCESS` also shows a `GROUPS` checklist, with each group's roles
beside its name. Ticking a group adds the person to it, and they then hold its roles. To make
groups and give them roles, see [Give access through a group](/docs/give-access-through-a-group/).

## Troubleshooting

**The person can't find `CREATE ACCOUNT`.**
Creating an account works only on your home network. Have them open `<cluster-id>.local` from
a device on it.

**The person signed in but sees only their Profile.**
They have no Rasputin role yet. Give them one in their drawer and press `SAVE ACCESS`; it
reaches them without signing in again. If they still have a setup step to finish, a privileged
role waits until they have.

**`This would leave nobody with the Administrator role. Give it to someone else first.`**
The change would leave nobody able to administer the cluster. Give someone else Administrator
first, either as their own role or through a group, then try again.

**`This role starts after` … `finishes setting up their account at the next sign-in.`**
The person has a step to finish first. The role starts once they sign in and finish it.
