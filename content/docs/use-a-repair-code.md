---
title: "Use a repair code"
description: "The last way back in when no administrator can sign in: make a one-time repair code on the control plane, open a repair session, and restart sign-in or reset one administrator's sign-in."
weight: 15
applies-to: "2026.12.0"
---

Use this page when no administrator can sign in: sign-in itself is not working, or every
administrator has lost every way in. If any administrator can still sign in, use path 3 of
[Forgot your password](/docs/forgot-your-password/) instead.

You make a one-time repair code on the control plane, as `root`, and type it into the repair
page in a browser. The code opens one repair session. A repair session can only bring sign-in
back: it can restart sign-in, and it can reset one administrator's sign-in.

## Before you start

**You need root on the control plane.** There are two ways to get it:

- an SSH key the control plane accepts, on the computer you are using;
- the console root password, typed at the control plane's own screen and keyboard, or at its
  serial console where the repair page lists one.

**The console root password is optional, so it may never have been set.** It is set at the
first-run step `Set the console root password` ([Finish first-run setup](/docs/finish-first-run-setup/)),
or later under Settings → `NODE ACCESS` → `CONSOLE ROOT PASSWORD`
([Settings](/docs/settings/#console-root-password)). A control plane with neither the password
nor a key raises the alert `There is no last-resort way in: set a console password in Settings → Node access.`
If you can still sign in, set the password now.

**With neither the password nor a key, no repair code can be made.** What remains is to flash
the control plane again and [restore a cluster](/docs/restore-a-cluster/) from your backup
disk. That brings the accounts back as they were when the backup was taken;
[What a restore undoes](/docs/what-a-restore-undoes/) lists what changes. Without an adopted
backup disk, the flashed control plane starts with no accounts. If you do have root, use the
repair code and don't flash anything: flashing erases the accounts, and a restore brings back
only what the backup holds.

**The screen way needs a screen and a USB keyboard.** On a Raspberry Pi 4 or 5, use a
micro-HDMI to HDMI cable in HDMI 0, the micro-HDMI port nearest the USB-C power socket. On an
amd64 box, use its own video output.

**The serial way runs at 115,200 baud.** The repair page lists it only on a control plane that
has a serial login.

- On a Raspberry Pi 4, it is GPIO 14 and 15 on the pin header, through a 3.3-volt USB serial
  adapter: the adapter's ground to a ground pin, its RX to GPIO 14 and its TX to GPIO 15.
- On a Raspberry Pi 5 Model B, it is the 3-pin debug connector. Plug in a Raspberry Pi Debug
  Probe, or a 3-pin JST-SH to 3.3-volt USB serial cable.

**You need a computer or phone on the same network that trusts the cluster's certificate.** A
device you have signed in from before already does. Otherwise see
[Get in the first time](/docs/get-in-the-first-time/).

**For the SSH way you need `ssh`.** Run `ssh -V`; it prints a version if the SSH client is
installed. To install it, see
[Replace or revoke an SSH key](/docs/replace-or-revoke-an-ssh-key/#before-you-start). The `-t`
in the commands below gives the command a terminal. `rasputin-api repair-code` prints the code
only to a terminal, so that the code never lands in a file or a pipe, and `ssh` gives a command
no terminal unless you add `-t`.

**The placeholders.** Replace each one, angle brackets included:

- `<cluster-id>` is your cluster's own identifier, fixed when you provisioned it.
- `<control-plane-address>` is the control plane's address on your network. Find it in your
  router's DHCP lease list, where the control plane appears under its cluster id.

## Do this

1. **Make a code**, in one of these ways:
   - Over SSH, run:

     ```
     ssh -t root@<cluster-id>.local rasputin-api repair-code
     ```

     If `<cluster-id>.local` doesn't resolve, use the address instead:

     ```
     ssh -t root@<control-plane-address> rasputin-api repair-code
     ```

   - At the control plane's screen and keyboard, or its serial console, type `root` at the
     `login:` prompt, then the console root password, then:

     ```
     rasputin-api repair-code
     ```

2. **Read the output.** It prints `Repair code, shown once:`, the code, and one or two
   addresses. Keep it on screen. Type the code only into the repair page, never into a command,
   a message or a file.
3. **Open the repair page.** On your computer or phone, open the first address,
   `https://<cluster-id>.local/repair`, or the second if that name doesn't open. **If the
   browser shows a certificate warning, stop and don't type the code.**
4. **Open the session.** Type the code into `REPAIR CODE` and press `OPEN REPAIR SESSION`.
   Capitals and dashes don't matter.
5. **At the console, type `exit`** to log out, if you made the code there.
6. **Restart sign-in if it is down.** If the page shows any sentence other than
   `Sign-in is running. Sign in normally, then end this repair session.`, press `RESTART`.
   Wait for that sentence.
7. **If sign-in is running but still no administrator can sign in, reset one:**
   - press `RESET THIS ADMIN'S SIGN-IN` beside the account, and read what it does;
   - type a temporary password into `TEMPORARY PASSWORD` and press `CONFIRM`;
   - wait until `JOBS` shows `accounts.repair_reset — succeeded`.
8. **Sign in.** Press `SIGN IN NORMALLY`. If you reset an account, sign in to it with the
   temporary password, then choose a new password and save new recovery codes. The reset
   doesn't change the account's roles.

## Details

### What a repair session can and cannot do

A repair session shows the sign-in service's state and can restart it. It can reset the sign-in
of one account, once: an administrator, or an account whose role is waiting for it to finish
setting up (its row in [Give someone access](/docs/give-someone-access/) shows
`ROLE STARTS AT NEXT SIGN-IN`). Nothing else in the console works in a repair session.

It restores nothing. Accounts that are gone stay gone: they come back only from a backup, by
[restoring a cluster](/docs/restore-a-cluster/).

### When the code and the session end

The code stops working when it is used, when a newer code is made, when an administrator signs
in normally, or when the control plane's api restarts. Each code opens one session.

The session ends when you press `END REPAIR SESSION` (`SIGN IN NORMALLY` presses it for you),
when an administrator signs in normally, when a newer code is used, when the control plane's
api restarts, or after seven days.

Because a normal administrator sign-in ends the session, ask other administrators not to sign
in while you work.

### What the reset changes

The page asks you to confirm before it resets anything. Its confirmation reads, with the
account's name in place of `<name>`:

> This resets `<name>`'s sign-in: it removes their passkeys, security keys, authenticator apps,
> recovery codes and roles, and sets the temporary password you type. They sign in with it,
> choose a new password and save new recovery codes, then they are an administrator again, and
> their account no longer requires a second step. This is recorded and raises an alert.

Despite that wording, the reset keeps every role the account holds: it changes only how the
account signs in.

Tell the temporary password to the account's owner in person. Don't send it in a message or
write it into a file. It is replaced at their next sign-in.

One repair session resets one account. To reset another, make a new code.

### What the control plane's console offers

- The screen shows a `login:` prompt. Nothing logs in by itself.
- A serial login exists only where the repair page lists the serial way. There is none on an
  amd64 control plane, and none on a control plane that drives a
  [BitScope blade rack](/docs/bitscope-rack/#the-rack-manager) over its serial port.
- `root` is locked at the console until a console root password is set.
- SSH accepts keys only, never a password.
- The browser serial console in [Open a serial console](/docs/open-a-serial-console/) needs a
  signed-in session, so it is no way in here.

### The alerts it raises

Making a code raises `A break-glass code was issued on the control plane.` Opening a session
raises `A break-glass code was used to open a repair session.` A reset raises
`A break-glass repair reset an administrator's sign-in.` Once you are signed in, open
[Alerts](/docs/respond-to-an-alert/) and check that each one was yours.

## Troubleshooting

**The browser shows a certificate warning on the repair page.**
This device doesn't trust the cluster's certificate, so the page may not be your control plane.
Don't type the code. Use a device that trusts the cluster; see
[Get in the first time](/docs/get-in-the-first-time/).

**`ssh` can't resolve `<cluster-id>.local`.**
Your computer or network doesn't resolve `.local` names. Use
`ssh -t root@<control-plane-address> rasputin-api repair-code` instead. See
[Get in the first time](/docs/get-in-the-first-time/#troubleshooting).

**SSH asks for a password, or says permission denied.**
This computer holds no key the control plane accepts, and the control plane takes no password
over SSH. Use the computer that holds the key, or the console way.

**The console login refuses `root`.**
Either the password was mistyped, or no console root password was ever set. Check Caps Lock and
the keyboard layout, and try again. If none was ever set, see "With neither the password nor a
key" under [Before you start](#before-you-start).

**`This prints a one-time repair code, so run it in a terminal (ssh -t gives it one).`**
The command had no terminal. Add `-t` to the `ssh` command, or run it from a terminal window
rather than a script.

**`The control plane's api isn't taking repair codes. Is rasputin-api running?`**
The control plane's api is not running. Restart it, wait until it is running again, then make
the code again. At the console, run these one at a time:

```
systemctl restart rasputin-api.service
systemctl is-active rasputin-api.service
```

Over SSH, run the same commands from your computer:

```
ssh root@<cluster-id>.local systemctl restart rasputin-api.service
ssh root@<cluster-id>.local systemctl is-active rasputin-api.service
```

`systemctl restart` stops and starts the api. `systemctl is-active` prints `active` once it is
running; run it again until it does. If it never prints `active`, or the message comes back,
restart the whole control plane with `reboot` at the console, or
`ssh root@<cluster-id>.local reboot` over SSH. Your SSH connection closes. Once the control
plane is back, which is when the console shows `login:` again or the `is-active` command prints
`active`, make the code again.

**A message ending `so no code was made.`**
The api could not make a code this time. Run the command again. If the message comes back,
[open an issue](https://github.com/geekdojo/rasputin-control-plane/issues) with the message.

**`That repair code isn't right. Check it and try again.`**
The code was mistyped. Type it again from the screen. The letter O and the digit 0 count as
the same character, and so do I and 1, and B and 8.

**`No repair code is waiting. Run rasputin-api repair-code on the control plane first.`**
The code was already used, a newer code replaced it, an administrator signed in, or the api
restarted. Make a new code.

**`This device sent five wrong repair codes, so it can't try again until a new code is made.`**
Make a new code, then type it carefully.

**`Repair codes are typed only at the console's own address or the control plane's address on your network.`**
The browser is at another address. Open one of the addresses the command printed.

**A password rule appears after `CONFIRM`.**
The message appears near the bottom of the page, above `WHAT HAPPENS NEXT`, and the
`TEMPORARY PASSWORD` field is empty again. The temporary password doesn't meet the sign-in
rules, and the message says which. Type one that does and press `CONFIRM` again. A refused password doesn't use up the session's reset.

**The `accounts.repair_reset` line under `JOBS` shows `failed` and a message.**
The message says what was and wasn't removed, such as
`Rasputin couldn't start this person's repair reset, so nothing was removed.` or
`This person's second steps and recovery codes were removed, but the temporary password was refused:`.
This session's reset is used up. Make a new code and reset that account again.

**`This repair session has already reset a sign-in. Make a new repair code to reset another.`**
Each session resets one account. Make a new code to reset another.
