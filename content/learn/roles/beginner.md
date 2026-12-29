---
lesson: roles.beginner
---

## What you need

Nothing beyond reading. This lesson has no hands-on section: nothing to install or run, and no
account, Rasputin hardware or Rasputin code needed.

## The idea

Once a system knows who you are, it has to decide what you may do. That decision is
**authorization**, and roles are the usual way to organize it.

Start with the smallest piece. An **operation** is one action the system can perform for you:
restart a machine, read the alerts, uninstall an app, change someone's access. Every request you
make needs one operation.

A **role** is a named set of operations. "Viewer" might hold every operation that reads and none
that changes anything. "Operator" might hold the reads plus deploying and updating apps. A role
is just a convenient name for a set, so that you give a person one role instead of forty
operations.

People rarely hold only one set. A person can hold several roles of their own, and belong to
**groups**, each of which can carry roles too. What the person may do is the **union**: every
operation in any of their roles, their groups' roles included, each counted once. Nothing ranks
the roles, and no role subtracts anything. Adding a role or a group can only add.

The important design choice is what each check in the system asks. There are two ways to write
it:

- **By role name:** "is this person an Operator?"
- **By operation:** "does this person hold *uninstall an app*?"

A check by role name works only for the roles that existed when it was written. A check by
operation works for any role, including one nobody planned, because every role is made of the
same operations.

That is what makes **custom roles** possible: roles an administrator builds from operations. The
usual way to make one is to copy the closest existing role and remove what the person doesn't
need. Giving people only the operations they need is called **least privilege**. A role can also
be built from nothing, one operation at a time.

One warning belongs with every custom role. **An operation that can change who holds what is as
powerful as being an administrator**, whatever role it sits in, because whoever holds it can give
anyone any operation at all.

## A real example: Rasputin

[Rasputin](https://github.com/geekdojo/rasputin-os), an open-source system for running a small
group of computers at home, checks every console action by operation. It has three built-in
roles: Administrator ("Changes anything, including accounts."), Operator ("Deploys and updates
catalog apps, sets their secrets and runs system updates; sees the rest.") and Viewer ("Sees the
cluster, changes nothing."). They can't be edited. An administrator can duplicate one into a
custom role, or start one from nothing. Its console says: "A person can do what any of their
roles allows: their own role and the roles of every group they're in. Apps and devices access is
separate from these roles, and household members hold no Rasputin role." An update changes the
built-in roles and never a custom role. The
[role table's code](https://github.com/geekdojo/rasputin-control-plane/blob/8a6d5296e97ceac0405fdbc67105a1a9e55dc1da/api/internal/authz/roletable.go)
is public.

## What happens when a role isn't one anybody planned

### "Helpers", one operation short of Operator

A household runs a system with built-in roles, including Operator. The owner wants a teenager to
deploy and update apps but never uninstall one. So the owner copies Operator into a new role,
"Helpers", and removes one operation: *uninstall an app*. Helpers now holds everything Operator
holds, less that one.

Now imagine the system's checks were written by role name.

- The page that deploys apps asks "is this person an Operator?" The teenager holds Helpers, not
  Operator. Refused.
- The page that updates apps asks the same. Refused.
- In fact every check that asks for Operator refuses, because Helpers is not its name.

The new role, carefully built to hold almost everything Operator holds, gets almost nothing. To
make it work, someone would have to find every check in the code and add "or Helpers". The next
custom role would need the same edit everywhere again.

Now the same system, with checks written by operation.

- Deploying an app asks "does this person hold *deploy an app*?" Helpers does. Allowed.
- Updating asks for *update an app*. Allowed.
- Uninstalling asks for *uninstall an app*. Helpers doesn't hold it. Refused, which is exactly
  what the owner wanted.

Nothing in the code changed. Every check already knew how to read any set of operations, so a
role nobody planned works on the day it is made.

### Adding a group never takes anything away

Later the teenager joins a group called "Readers", which carries a role that can only look at
things. Does that narrow what they can do? No. Their access is the union of Helpers and the
Readers role. Helpers already includes every read, so the union is just Helpers. To take access
away, you remove a role or remove them from a group. Adding one never shrinks anything.

### A new release adds an operation

A year on, a new release of the system adds an operation: *restart an app*. Who gets it?

- The built-in roles belong to the system, so the release gives it to the ones it should,
  perhaps Operator and Administrator.
- Helpers is the owner's role. The release leaves it alone. The teenager doesn't gain
  *restart an app*.

That can feel like a gap, since Helpers was copied from Operator. It is deliberate. If the
release added the new operation to custom roles, people would gain a power nobody chose for
them. Leaving custom roles alone means the owner decides, and a good system says which
operations it added, so the owner can add them where they belong.

## Check yourself

1. A custom role holds everything Operator holds except one operation. Why would a check written
   as "is this person an Operator?" refuse it everywhere?
2. A person holds Viewer and belongs to a group that carries Operator. What can they do?
3. A release adds an operation. Why does a custom role not get it, even one copied from a
   built-in role that does?

### Answers

1. Because the check compares names, and the custom role's name isn't Operator. A check that asks
   for the operation itself would allow every action the role holds.
2. Everything in Viewer or Operator: the union of their roles, their group's included. Viewer
   adds nothing that Operator lacks, so in practice everything Operator holds.
3. A custom role belongs to whoever built it. Adding the new operation would give its holders a
   power nobody chose for them, so the owner adds it where it should go.

## Where to go next

- **Building one on a cluster:** [Make a custom role](https://rasputin.geekdojo.com/docs/make-a-custom-role/),
  in Rasputin's manual.
- **Giving a role to someone:** [Give someone access](https://rasputin.geekdojo.com/docs/give-someone-access/).
- **Before this lesson:** [What an identity provider does](https://rasputin.geekdojo.com/learn/identity-providers/beginner/),
  on telling who you are apart from what you may do.
