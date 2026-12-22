---
title: "Give access through a group"
description: "Give several people the same Rasputin roles at once: make a group, give it roles, add people to it. What a person can do when they hold roles from groups, and which group changes ask you to confirm."
weight: 14
applies-to: "2026.12.0"
---

Use this page to give several people the same Rasputin roles through a group, such as
"Household admins". To give one person access, see
[Give someone access](/docs/give-someone-access/).

Before you start: **every member of a group holds every role the group carries, and the role
starts at once.** Ticking Admin on a group makes every member an administrator, and on nodes a
BMC backend covers that includes root. See
[What each role can do](/docs/give-someone-access/#what-each-role-can-do).

## Do this

1. **Open Settings → `ACCOUNTS` → `GROUPS`.**
2. **Type a name in `group name` and press `ADD GROUP`.**
3. **Press the group's name** to open its drawer.
4. **Under `ROLES`, tick the roles and press `SAVE ROLES`.**
5. **Under `ADD SOMEONE`, press `ADD` beside each person.**
6. **If Rasputin asks you to sign in again, do;** the change goes through once you have.

## Details

### What a group gives

The `GROUPS` tab says:
`A group with roles and no apps works only in Rasputin. A group with apps and no roles is sent only to those apps. A group with both does both. A new group has neither.`

No app can take group names yet: a group's apps list shows `No app can receive groups.` So
today a group works only in Rasputin, through its roles. A new group has no roles until you
save some.

A group gives Rasputin roles only. `APPS & DEVICES` stays a choice you make for each person in
their own drawer.

**A role from a group starts at once,** even for someone who still has a setup step to finish,
such as choosing a new password. An administrator's `RESET PASSWORD` doesn't set it aside
either. Only the role you choose in a person's own drawer waits, or is set aside, until they
finish that step. See [Forgot your password](/docs/forgot-your-password/).

### What a person can do

The `ROLES` tab says:
`A person can do what any of their roles allows: their own role and the roles of every group they're in.`

A person's own role is still one choice, `RASPUTIN ROLE` in their drawer. Each group they are in
adds its roles on top. The `ROLE` column under `PEOPLE` lists every role a person holds, their
own and their groups', for example "Viewer and Admin".

A person's drawer shows where their roles come from:

- under `RASPUTIN ROLE`, a line such as "Their groups give them Operator (from Household
  admins)." It reads `Their groups give them` … `(from` … `)`, and appears only when a group
  gives them a role;
- `GROUPS` lists each group they are in, with that group's roles, or says `Not in any group.`

### The apps that receive a group

No app can be ticked here yet. A group's drawer has a section `APPS THAT RECEIVE THIS GROUP`.
It lists `Rasputin` with the note `Gets access from its role, not from group names.`, then says
`No app can receive groups.` The `APPS` column on the `GROUPS` tab reads `None`.

When an app that takes group names is offered there, ticking it would send that app the names
of each member's groups that list it.

### Changes that move someone's roles

`SAVE ROLES`, `REMOVE` and `DELETE GROUP` can change what people can do. Before sending one that
does, the drawer lists each person whose roles change, one line each, for example "Maya Ross:
Operator → No role.", and asks you to press `CONFIRM`.

`DELETE GROUP` on a group with members always asks `CONFIRM`, even when nobody's roles change.
The dialog says how many people are in the group, for example
`1 person is in this group. Deleting it takes them out of it.`, followed by any of those
per-person lines.

`ADD`, and any other change that moves nobody's roles, send at once.

### Your own role and the last administrator

An administrator may change their own role, directly in their own drawer or through groups.
**Lowering your own role applies at once to your open sessions, and only another administrator
can give it back.**

Both drawers refuse, before anything is sent, a change that would leave no enabled
administrator:
`This would leave no administrator. Give someone else the administrator role first.`
That rule is why a cluster always has an administrator.

A change that gives someone Operator or Admin, or that changes your own groups, asks for a
fresh sign-in first. If Rasputin asks you to sign in again, do; the change goes through once
you have.

## Troubleshooting

**`This would leave no administrator. Give someone else the administrator role first.`**
The change would leave nobody able to administer the cluster. Give someone else Admin first,
either as their own role or through a group, then try again.

**You lowered someone's role but `ROLE` still shows it.**
A group gives it to them. Their drawer's `Their groups give them` line names the group. Change
that group's roles, or remove them from it.

**No app can be ticked under `APPS THAT RECEIVE THIS GROUP`.**
That is expected: `No app can receive groups.` No app that takes group names is offered yet.

**The group drawer has no `ROLES`.**
The cluster runs an older release, from before groups carried roles. Update it; see
[Roll out an update across the fleet](/docs/roll-out-an-update/).
