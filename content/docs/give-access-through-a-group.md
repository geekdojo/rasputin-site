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
starts at once.** Ticking Administrator on a group makes every member an administrator, and on
nodes a BMC backend covers that includes root. See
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

Only an app that takes group names can be sent a group: an outside server whose
`ACCESS COMES FROM` is `Group names`. Rasputin and the apps that take a role don't use group
names. Until you tick such a server for a group, the group works only in Rasputin, through its
roles. A new group has no roles until you save some.

A group gives Rasputin roles only. `APPS & DEVICES` stays a choice you make for each person in
their own drawer.

**A role from a group starts at once,** even for someone who still has a setup step to finish,
such as choosing a new password. Only a privileged role you tick in a person's own drawer waits
until they finish that step. See
[Give someone access](/docs/give-someone-access/#what-each-role-can-do).

### What a person can do

The `ROLES` tab starts:
`A person can do what any of their roles allows: their own role and the roles of every group they're in.`

A person's own roles are the ones ticked under `RASPUTIN ROLES` in their drawer. Each group they
are in adds its roles on top. The `ROLE` column under `PEOPLE` lists every role a person holds,
their own and their groups', for example "Operator and Helpers", where Helpers is a custom role.

A person's drawer shows where their roles come from:

- under `RASPUTIN ROLES`, a line such as "Their groups give them Operator (from Household
  admins)." It reads `Their groups give them` … `(from` … `)`, and appears only when a group
  gives them a role;
- `GROUPS` lists each group they are in, with that group's roles, or says `Not in any group.`

### The apps that receive a group

A group's drawer has a section `APPS THAT RECEIVE THIS GROUP`. It lists `Rasputin`, and every
app that takes a role, each with the note `Gets access from its role, not from group names.`
Those can't be ticked.

An outside server whose `ACCESS COMES FROM` is `Group names` has a checkbox there. Tick it and
press `SAVE APPS`: the server then receives, for each member, the names of their groups that
list it. The `APPS` column on the `GROUPS` tab names the apps a group is sent to, or reads
`None`. With no such server, the section says `No app can receive groups.`

When you add a server to a group that carries a privileged role, `SAVE APPS` asks `CONFIRM`
first, with a warning such as "People in this group get the Operator role in Rasputin. This app
will also receive the group's name. Some apps give administrator rights from group names."

### Changes that move someone's roles

`SAVE ROLES`, `REMOVE` and `DELETE GROUP` can change what people can do. Before sending one that
does, the drawer lists each person whose roles change, one line each, for example "Maya Ross:
Operator → No role.", and asks you to press `CONFIRM`.

`DELETE GROUP` on a group with members always asks `CONFIRM`, even when nobody's roles change.
The dialog says how many people are in the group, for example
`1 person is in this group. Deleting it takes them out of it.`, followed by any of those
per-person lines.

`ADD`, and a `SAVE ROLES` or `REMOVE` that moves nobody's roles, send at once.

### Your own access and the last administrator

You can take a role away from yourself, in your own drawer or through a group, but you can't
give yourself access you don't already have. A change that would, such as `ADD` for yourself
on a group that carries more than you hold, is refused before anything is sent:
`You can't give yourself access. Ask another administrator.`
**Taking a role away from yourself applies at once to your open sessions, and only another
administrator can give it back.**

Both drawers refuse, before anything is sent, a change that would leave no enabled person
holding Administrator:
`This would leave nobody with the Administrator role. Give it to someone else first.`
That rule is why a cluster always has an administrator.

A change that gives someone a privileged role they don't hold yet, such as Operator or
Administrator, or that changes your own groups, asks for a fresh sign-in first. If Rasputin
asks you to sign in again, do; the change goes through once you have.

## Troubleshooting

**`This would leave nobody with the Administrator role. Give it to someone else first.`**
The change would leave nobody able to administer the cluster. Give someone else Administrator
first, either as their own role or through a group, then try again.

**`You can't give yourself access. Ask another administrator.`**
The change would give you access you don't hold now, directly or through a group. Ask another
administrator to make it.

**You took away someone's role but `ROLE` still shows it.**
A group gives it to them. Their drawer's `Their groups give them` line names the group. Change
that group's roles, or remove them from it.

**No app can be ticked under `APPS THAT RECEIVE THIS GROUP`.**
Only an outside server whose `ACCESS COMES FROM` is `Group names` can be ticked. An app listed
with `Gets access from its role, not from group names.` goes by roles instead. With no such
server, the section says `No app can receive groups.`

**The group drawer has no `ROLES`.**
The cluster runs an older release, from before groups carried roles. Update it; see
[Roll out an update across the fleet](/docs/roll-out-an-update/).
