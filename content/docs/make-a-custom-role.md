---
title: "Make a custom role"
description: "Build a role from the operations someone needs, starting from a built-in role or from nothing. What a role covers, how roles add up, and what happens to roles when Rasputin updates or falls back."
weight: 16
applies-to: "2026.12.0"
---

Use this page when none of the built-in roles fits someone: you want a role that can do some of
what Operator does, or a few things from several roles.

Before you start: **an operation marked `Can give its holder any access` lets whoever holds it
give anyone any access**. Put one in a custom role only
for someone you would make an administrator.

## Do this

1. **Open Settings → `ACCOUNTS` → `ROLES`.**
2. **Press the closest built-in role**, for example `Operator`.
3. **Press `DUPLICATE`, type a `NAME`, and press `DUPLICATE`.**
4. **Press the new role** in the list.
5. **Under `OPERATIONS`, clear or tick operations.** A task's own checkbox clears or ticks every
   operation in it.
6. **Press `SAVE ROLE`.**
7. **Give the role to people** as [Give someone access](/docs/give-someone-access/) describes.

To start a role from nothing instead, press `ADD ROLE`.

## Details

### The built-in roles

Rasputin has three built-in roles, each tagged `Built-in`:

| Role | What it says |
| --- | --- |
| Administrator | `Changes anything, including accounts.` |
| Operator | `Deploys and updates catalog apps, sets their secrets and runs system updates; sees the rest.` |
| Viewer | `Sees the cluster, changes nothing.` |

A built-in role can't be edited. Its drawer says `Built-in roles keep the operations Rasputin gives them. Duplicate this role to change them.`

### What a role covers, and what it doesn't

A role decides only what someone can do in Rasputin's console. `APPS & DEVICES` (signing in to
apps, and adding devices to the private network) and network access are set separately, in the
person's drawer, and no role changes them. The `ROLES` tab says so:
`Apps and devices access is separate from these roles, and household members hold no Rasputin role.`

### Operations and tasks

An operation is one action, such as uninstalling an app. A role is a set of operations. The
checklist groups them under tasks, so a whole area can be ticked at once, but a role is saved as
its operations, never as tasks.

Two marks warn you about the most powerful operations:

- `Gives administrator-level power`: the operation is as strong as an administrator's.
- `Can give its holder any access`: the operation lets its holder change who holds what, or reach
  a node or an app as root. That reaches every other operation.

The marks are warnings. Rasputin doesn't stop you from putting either in a custom role.

### Holding several roles

A person can hold several roles, and their roles from groups count too. They can do whatever any
of their roles allows, and adding a role or a group never takes anything away. In `RASPUTIN ROLES`
each role is a checkbox. A person's drawer lists what their groups add, for example "Their groups
give them Operator (from Household admins).". The badge in the top bar shows the first role's name
and `+1`, `+2` and so on for the others.

### Saving a role that people hold

When a save changes what someone can do, `CONFIRM` lists each holder's gains and losses before
anything changes. When a holder gains an operation marked `Gives administrator-level power`, it
adds `You'll sign in again to make this change.`, and the change waits for that sign-in.

### Your own access

You can take access away from yourself, but never give it:
`You can't give yourself access. Ask another administrator.` That holds for a role you hold, too.
A change that would leave nobody holding Administrator is refused:
`This would leave nobody with the Administrator role. Give it to someone else first.`

### Deleting a role

`DELETE` shows only while nobody holds the role, directly or through a group, and nobody is
waiting to be given it. Otherwise the role's drawer names them, for example "Maya Ross still
holds this role. Remove it from them first.". Built-in roles can't be deleted.

### When Rasputin updates

An update changes the built-in roles and never a custom role. When a release adds operations, the
built-in roles get the ones Rasputin gives them, and your custom roles don't, so nobody gains a
power you didn't choose. An alert says the release "adds 2 operations that custom roles don't
have." and lists them. Add them to any custom role that should have them.

### If the cluster falls back to an older release

If an update falls back before it finishes, the older release puts back the sign-in data from
before the update. Every account change made since the update is undone, including roles given to
people. Custom roles you made are kept. A custom role given to a group that existed before the
update comes back when you update again. Give the others again.

While the cluster runs the older release, a person in such a group gets that group's custom role
back when this release starts again, even if you took away their access there. Remove them from
the group too.

If the cluster falls back after an update finished, the older release doesn't start sign-in ("The
sign-in data was last used by a newer sign-in version …"), so nobody can change roles there.
Restarting doesn't bring the newer release back. Reflash the control plane with the release that
took your latest backup, then [restore that backup](/docs/restore-a-cluster/).

## Troubleshooting

**`An administrator needs to give you access.` right after an update.**
The tab was open from before the update. After updating, reload any open console tab.

**`Rasputin is updating accounts. Try again in a moment.`**
Rasputin is bringing accounts up to date after it started. Wait a moment and try again.
