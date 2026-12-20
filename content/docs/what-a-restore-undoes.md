---
title: "What a restore undoes"
description: "After you restore a cluster, accounts and sign-in are back as they were when the backup was taken. What that undoes, and what to redo."
weight: 63
applies-to: "2026.12.0"
---

Use this page right after you [restore a cluster](/docs/restore-a-cluster/). A restore puts
accounts and their sign-in methods back as they were when the backup was taken, so every
account change made since that backup is undone. The restore screen doesn't list them; this
page does.

Since the backup was taken:

- A person you removed can sign in again.
- A password or passkey someone changed is back to the old one.
- A sign-in you revoked works again.
- An account created since is gone.

## Do this

1. **As an administrator, open Settings → `ACCOUNTS` → `PEOPLE`.** For each change you made
   since the backup, open the person's drawer and make it again: `DELETE`, `DISABLE`,
   `SAVE ACCESS`, `SIGN OUT EVERYWHERE`, `REMOVE SECOND STEPS` and `RESET PASSWORD`.
2. **Ask anyone whose account was created since the backup to create it again**, and give them
   access again. See [Give someone access](/docs/give-someone-access/).
3. **Ask each person to open their Profile** and redo their own changes:
   - `CHANGE PASSWORD` if they changed their password since the backup;
   - `REMOVE` on any sign-in method they removed since;
   - `MAKE NEW CODES` if they replaced a lost sheet of recovery codes since.

## Details

### Why sign-in comes back as it was

The restore puts the cluster's sign-in data back exactly as it was in the backup. Nothing in
the backup records what changed after it was taken, so the restore cannot keep later changes.

## Troubleshooting

**Someone signs in with a password they changed after the backup, and it fails.**
Their old password is back. They sign in with that one and press `CHANGE PASSWORD` in their
Profile. If they don't remember it, see [Forgot your password](/docs/forgot-your-password/).

**A person you removed after the backup is back on the list.**
Open their drawer and press `DELETE` again.
