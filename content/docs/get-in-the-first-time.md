---
title: "Get in the first time"
aliases:
  - /docs/getting-started/
description: "Install the cluster's certificate, create the first account with a password and recovery codes, and sign in. The one-time task, what it asks of you, and what to do when a step doesn't take."
weight: 10
applies-to: "2026.12.0"
---

Getting in is a one-time job per device: teach the device to trust your cluster, then create
the first account, which becomes the cluster's administrator.

Throughout, `<cluster-id>` is your cluster's own identifier, fixed when you provisioned it. A
cluster that was never named answers to `rasputin.local`.

What first run asks of you, before you start:

- A password of at least 15 characters. The sign-in page suggests three or four unrelated
  words. You sign in with it everywhere.
- Somewhere to keep recovery codes. Right after the account is created, the sign-in page
  shows a sheet of recovery codes. This is the only time codes are made for you. Each code
  works once, and a code is how you choose a new password if you forget yours. Put them in a
  password manager or on paper. If you download them, move them and then delete the file.
  Later you can make a new sheet with `MAKE NEW CODES` in your Profile.

That is all it asks. The first account is the administrator from the moment it is created. A
second step (a passkey, a security key or an authenticator app) is optional for everyone,
administrators included. To have your account ask for one at every sign-in, add one in your
Profile, then press `TURN ON` under `REQUIRE A SECOND STEP`.

Anyone else who creates an account later starts with no access. Until an administrator gives
them some, they see "Your account is ready, but an administrator hasn't given you access
yet…". See [Give someone access](/docs/give-someone-access/).

## Before you start

This document starts at a node that has been flashed and booted. If you have not got that far
yet, this is what the first node takes:

- **A first node**: a Raspberry Pi, or any UEFI amd64 box. This one becomes the **control
  plane**: the web UI and API your browser talks to. More nodes can follow later; one is
  enough to start. See [supported hardware](/docs/hardware/) for what has been
  booted, and what is only expected to work.
- **Storage for it**: a microSD card, NVMe, or USB drive to flash.
- **A wired network with DHCP**, the kind you already have. (IPv4 only, by design.)
- **A computer to flash from**: macOS or Linux for the one-command path; Windows works via
  the manual steps.
- **Your SSH public key**: optional but recommended. Images ship with **no key baked in**, so
  the one you provide is the only way in over SSH. See [Seed an SSH key while you still
  can](/docs/add-a-node/#seed-an-ssh-key-while-you-still-can).

On macOS or Linux, plug the first node's card or drive into your computer and run:

```
curl -fsSL https://rasputin.geekdojo.com/bootstrap.sh | sudo bash
```

It asks four questions (which hardware, a name for the cluster, a name for the node, which
SSH key), then downloads the latest stable image, verifies its SHA-256 against the release
manifest, flashes the drive (external drives only, behind a typed confirmation), writes your
control-plane seed, and reads it back from the medium to prove it landed.

On Windows, or to do each step by hand: take an image from the [Download page](/download/),
verify it, flash it, and drop a `rasputin-seed.env` on the volume labeled `RASPUTIN-OS`. The
[seed-file reference](/docs/provisioning/) covers every field. Scripting the flash, or letting
an AI agent drive it? Every prompt above has an env-var override, including a no-write dry
run; the contract is on [Install with an AI agent](/docs/agents/).

Then slot the card, connect ethernet, and power on. First boot takes a few minutes.

## Do this

1. **Open a browser and type your cluster's address with no `https://`**:
   `<cluster-id>.local`. You land on a page headed `SECURE YOUR CONNECTION`.
2. **Install the cluster's certificate** using the block for your operating system. Copy the
   command from your own screen, because the page builds it with the address you arrived by.
   - **macOS**: one command in Terminal. It asks for your password.
   - **Linux**: the Debian / Ubuntu or Fedora / RHEL command. If you use Chrome, or Chromium
     from your distribution's packages, also run the Chrome and Chromium command. If you use
     Firefox, also run the Firefox command; read
     [Firefox on Linux still warns](#troubleshooting) first.
   - **Windows**: `DOWNLOAD CERTIFICATE`, then right-click the file → *Install Certificate…* →
     *Local Machine* → *Place all certificates in the following store* → *Browse* → *Trusted
     Root Certification Authorities*.
   - **iPhone / iPad**: `DOWNLOAD CONFIGURATION PROFILE`, install it under
     *Settings → General → VPN & Device Management*, then switch it on under
     *Settings → General → About → Certificate Trust Settings*. Both steps.
3. **Quit your browser completely and reopen it.** Browsers read newly installed
   certificates only when they start.
4. **Go back to the trust page and press `CONTINUE SECURELY`.**
5. **Press `CREATE THE FIRST ACCOUNT`.** The address changes to `https://sso-<cluster-id>.local`,
   the cluster's sign-in page. If the browser shows a certificate warning there, stop: see
   [Troubleshooting](#troubleshooting).
6. **Choose a sign-in name and a password, fill in the rest of the form, and press
   `Create an account`.**
7. **At `Save your recovery codes`, save the codes**, tick
   `I have saved these codes somewhere safe` and press `Continue`.
8. You land on `FIRST-RUN SETUP`. See [Finish first-run setup](/docs/finish-first-run-setup/).

On every later visit, open `https://<cluster-id>.local`, press `SIGN IN`, and sign in with
your sign-in name and password.

**Do steps 1 to 4 again on each device you want to use**, such as a phone or a second laptop.
The trust page carries a QR code captioned `SCAN TO OPEN`, so a phone can reach it without
typing. Check the address row is labeled `NAME`, not `HOST`, before you scan it.

## Details

### What installing the certificate actually establishes

Your cluster is not on the public internet and has no public domain name, so no public
certificate authority can vouch for it. Instead **the cluster mints its own certificate
authority the first time it powers on** and issues itself certificates for its own names.
The certificate is real and the encryption is real. Until a device has been handed that
authority, though, the device has no way to check *who* it is talking to, so it shows a
warning.

Installing the authority buys you two things: your browser can verify that the machine
answering to your cluster's names is your cluster, and passkeys work, because a browser offers
them only on a secure connection it trusts.

**What it does not buy you.** It is not authentication *of you*: that is your password, and a
second step if you add one. It does not encrypt anything that was not already encrypted; the
connection was encrypted before you installed it. It says nothing about any other device on
your network. And it is strictly per device: installing it on your laptop does nothing for
your phone, and nothing for a second browser on the same machine that keeps its own
certificate store.

**If you skip it**, the browser warns at the sign-in page, and the trust page's own advice
applies: a certificate warning on a sign-in page means it isn't your Rasputin, so don't sign
in past one. Without the certificate your browser cannot tell your cluster apart from
something else on your network answering to its name. On a home network that is a low risk,
but not zero, and the warning returns on every visit, on every device.

**What you cannot take back.** Installing writes to the device's own trust store, so the
change is to your laptop or phone, not to the cluster. It stays in place until you remove it
on that device. One command on the trust page replaces a file outright if you run it blind:
the Linux **Firefox** command ends by replacing `/etc/firefox/policies/policies.json`, which
removes any Firefox policy your machine or your distribution already set. Read
[Firefox on Linux still warns](#troubleshooting) before you run it.

### The passkey is bound to the cluster's name

Your password is your base sign-in, and it works everywhere. A passkey is an add-on: an extra
way to sign in that you can add in your Profile, and your password keeps working beside it.

The binding is the passkey's security property. Your browser ties a passkey to the **name**
of the page it was made on. A passkey you add from your Profile is made at the cluster's
sign-in page, `sso-<cluster-id>.local`, so it is offered only there and cannot be replayed
anywhere else. Two things are needed that Rasputin cannot fake:

- **A secure connection the browser trusts**: `https://`, with the cluster's certificate
  installed.
- **A domain name, never an IP address.** A browser will not tie a passkey to a bare IP
  address.

So the cluster's numeric address on your network fails on both counts at once, and is the most
common "my passkey isn't offered" cause. **The supported path is the cluster's own name over
HTTPS**: `https://<cluster-id>.local`, with the certificate installed. It needs no tunnel, no
port forwarding, and no extra software. Always come back by that name.

**What the binding does not protect.** It binds a credential to a *name*, not to a person:
anyone who can unlock a device that holds your passkey can sign in as you. It says nothing
about where you are connecting from, and it does not make the cluster reachable from outside
your own network.

**If you lose a passkey,** your password still signs you in. If you forget your password, see
[Forgot your password](/docs/forgot-your-password/).

### Signed in here before this update? Continue with your passkey

A cluster that was set up before passwords arrived had passkey-only accounts. On such a
cluster the sign-in page offers `Signed in here before this update? Continue with your passkey`.
Press it, approve your passkey, then choose a password and add your email at
`CHOOSE A PASSWORD`, and press `SAVE AND CONTINUE TO SIGN IN`. From then on you sign in with
the password. A passkey made before the update no longer signs in at the sign-in page; add a
new one from your Profile if you want one.

### Signing in protects the web interface, not the box

**What it protects.** Signing in gates the web interface and the API behind it. Nobody reaches
your cluster's controls across the network without an account an administrator has given
access to.

**What it does not protect.** Every node has a local console: a monitor and USB keyboard, or a
serial adapter. Root's console login is locked until you set a console root password, in
first-run setup or under Settings → NODE ACCESS. Once one is set, anyone who knows it and can
reach a node's console is root on that node. See
[Settings](/docs/settings/#console-root-password).

**What follows for you.** Physical access to a node is access to its disk: its data, its
credentials, and its place on your cluster. Signing in is not what keeps someone out of the
box, so decide where the hardware lives accordingly. If a node has been out of your control,
re-provision it rather than trusting it back onto the cluster.

**Give yourself a way in that isn't the console.** Rasputin's SSH server accepts keys and
nothing else (there is no password to authenticate with over the network), and the image
ships no key at all. So supply your SSH public key when you enroll each node. Skip it and
that node has no network shell: fixing it means going to it in person and using the console,
which needs a console root password. Store your key once under Settings → NODE ACCESS →
`SSH KEY FOR NEW NODES` and every enrollment after that offers it prefilled. Note the limit
before you rely on it: that stored key applies to *future* enrollments only, so adding it
later grants nothing on nodes already running, and removing it revokes nothing. See
[Settings](/docs/settings/#ssh-key-for-new-nodes).

## Troubleshooting

**The browser says it can't connect.**
First boot takes a few minutes and nothing is listening until it finishes. That is the boot,
not a failure. Scripting the wait? `curl -fsS http://<cluster-id>.local/healthz` answers
`{"status":"ok"}` the moment the control plane is up.

**`<cluster-id>.local` never resolves at all.**
Routine on Windows without mDNS, and behind some routers. Find the node in your router's DHCP
lease list (the control plane appears under its cluster id) and browse to its IP address
directly to install the certificate. The trust page then says signing in needs the cluster's
name; sign in only by `<cluster-id>.local`.

**The browser says the certificate is *expired* on a freshly flashed node.**
The node's clock is wrong, not its certificate. This is common on boards with no
battery-backed clock, on networks with broken NTP. See [time sync](/docs/provisioning/#time-sync).

**You still see a browser warning after installing the certificate.**
Quit the browser completely and reopen it; a reload is not enough, and this fixes most cases.
Each device is separate, so a warning on your phone means the phone still needs the install.
A second browser on the same machine is usually fine on macOS and Windows, which share one OS
store, but a browser that keeps its own store needs its own step. On Linux, Chrome, Chromium
and Firefox each need their own command from the trust page.

**A certificate warning at `https://sso-<cluster-id>.local`.**
Don't sign in past it. Install the certificate on this device and quit and reopen the browser.
If the warning stays, the page answering that name may not be your cluster.

**Firefox on Linux still warns.**
Firefox never consults the system trust store, so the Debian/Ubuntu and Fedora/RHEL commands
cannot help it. The page's Firefox command fixes it by writing a Firefox enterprise policy,
and its final step **replaces** `/etc/firefox/policies/policies.json`. If that file already
exists (a managed workstation, or anywhere policies are already set), do not run the command
whole: run only its `curl` and `install` parts, which put the certificate at
`/usr/local/share/rasputin/mesh-ca.pem`, then merge this into your existing file by hand:

```
"Certificates": { "Install": ["/usr/local/share/rasputin/mesh-ca.pem"] }
```

Either way, fully quit Firefox and reopen it. The policy is read at startup.

**On iPhone or iPad the profile installed but the warning stays.**
The second step was missed. Open *Settings → General → About → Certificate Trust Settings*,
and switch the profile on. Installing alone does not trust it.

**The trust page's address row reads `HOST`, not `NAME`.**
The page could not read the cluster's name over the plain-HTTP connection, which is common on
the very first visit, so it is showing the address you arrived by. The QR code carries that
same address. Reach the page by `<cluster-id>.local` and check the row again before you scan
it.

**`This address can't be used to sign in.`**
You reached the console at an IP address or another name. The sentence before it names the
address to sign in at: open that one.

**`Sign-in isn't reachable right now. Rasputin is still running; an administrator can see why on the alerts page.`**
Sign-in is running, but its name isn't known to be reachable on your network yet. Press
`TRY AGAIN`. If it stays, an administrator can see why on **Alerts**.

**`Sign-in isn't available right now. Try again in a moment.`**
The sign-in service is still starting, usually right after the control plane started or
restarted. Press `TRY AGAIN` after a moment.

**`Rasputin isn't answering.`**
The control plane did not answer. If it was switched on or restarted a moment ago, wait for
it to finish starting, then try again.

**`Wrong sign-in name or password.`**
One of the two is wrong, and the page does not say which. Check the sign-in name first. If
you've forgotten the password, press `Forgot your password?` and see
[Forgot your password](/docs/forgot-your-password/).

**`This account is locked after too many failed sign-ins. Ask an administrator to unlock it.`**
An administrator presses `UNLOCK` in your account's drawer under Settings → ACCOUNTS.

**`Too many failed sign-ins from this device. Wait a few minutes and try again, or sign in from another device.`**
This device is made to wait; your account still works from every other device. Wait, then
try again.

**`This password has appeared in a data breach`.**
The password you chose is on a public list of breached passwords. Your password was not sent
to check it. Choose a different one; the page also lets you keep it.

**`That passkey was made before Rasputin's sign-in changed and no longer works. Use your newer passkey or your password.`**
The passkey dates from before passwords arrived. Sign in with your password. If you have no
password yet, see
[Signed in here before this update?](#signed-in-here-before-this-update-continue-with-your-passkey)
