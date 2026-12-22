---
title: "Forgot your password"
description: "Three ways back into an account after a forgotten password: a passkey, a recovery code, or an administrator. Rasputin sends no email."
weight: 15
applies-to: "2026.12.0"
---

Use this page when you can't remember your password. There are three ways back in, and which
one you can use depends on what you set up before you forgot it.

Before you start, know two things:

- **Rasputin sends no email**, so there is no reset link to wait for.
- **Recovery codes exist only if they were made**: at first-run setup for the first account,
  or with `MAKE NEW CODES` in Profile. An account that never made codes has none. With no
  passkey and no codes, path 3, an administrator, is the way back in.

## Do this

1. **On the sign-in page, press `Forgot your password?`.** Then take the first path you can.
2. **Path 1, a passkey.** Go back to the sign-in page and sign in with your passkey. Then open
   your Profile and press `CHANGE PASSWORD`. A passkey works only at the sign-in page it was
   made for.
3. **Path 2, a recovery code.** Enter your sign-in name, then the code from your sheet with
   the number the screen shows at `RECOVERY CODE NUMBER <n>` (`<n>` is that number, such as 2).
   The codes are in order. If your copy has no numbers, count down the list: number 2 is the
   second code. Then choose a new password at `Choose a new password`. If your account
   requires a second step, you need the code and your second step.
4. **Path 3, an administrator.** Ask an administrator to type a temporary password in your
   account's drawer, press `RESET PASSWORD`, and tell it to you in person. Sign in with it, and
   choose a new password when the sign-in page asks.

## Details

### What each path changes

**A recovery code works once.** The code you used is spent. When you are back in, check how
many are left under `RECOVERY CODES` in your Profile, and press `MAKE NEW CODES` if you are
running low. A new sheet replaces the old one.

**Your other sign-ins end.** After a reset by recovery code, or by an administrator, Rasputin
signs you out on your other devices. Sign in there again with the new password.

**An administrator's reset sets a role aside.** If you are an operator or an administrator, an
administrator's `RESET PASSWORD` sets your role aside until you have chosen your new password
at your next sign-in. Your role comes back once you have. Only your own role is set aside: a
role a group gives you stays.

**The temporary password is told in person.** Don't send it in a message or write it into a
file. You replace it at your next sign-in, so it is short-lived either way.

### When none of the three works

[`Use a repair code`](/docs/use-a-repair-code/) on the sign-in page, under "Administrator, and
sign-in is broken?", is the last resort when no administrator can sign in: sign-in is not
working, or every administrator has lost every way in. See
[Use a repair code](/docs/use-a-repair-code/).

## Troubleshooting

**`Recovery codes can't be used for this account. Sign in with a passkey, or ask an administrator to reset your password.`**
The account has no recovery codes, or the sign-in name is wrong. Check the name. Otherwise use
path 1 or path 3.

**`That recovery code didn't work. Check it and try again.`**
The code must be the one with the number `RECOVERY CODE NUMBER <n>` shows, and unused. A
code with another number is refused. Find that number on your sheet and type its code again.
The codes are in order. If your copy has no numbers, count down the list: number 2 is the
second code.

**`This account requires a second step, so resetting its password needs one too.`**
Your account asks for a second step at every sign-in. Use your passkey, security key or
authenticator app together with a recovery code, or ask an administrator.

**`Your password is changed, but Rasputin couldn't end your other sign-ins. Ask an administrator to sign you out everywhere.`**
Your new password works. An administrator presses `SIGN OUT EVERYWHERE` in your account's
drawer to end your other sign-ins.

**`Rasputin couldn't confirm the password reset.`**
If you chose a new password, sign in with it. Otherwise start the reset again.

**Your passkey isn't offered.**
You are at a different address from the one the passkey was made at. Open
`https://<cluster-id>.local` and press `SIGN IN`. See
[The passkey is bound to the cluster's name](/docs/get-in-the-first-time/#the-passkey-is-bound-to-the-clusters-name).
