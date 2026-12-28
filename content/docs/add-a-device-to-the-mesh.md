---
title: "Add a device to the mesh"
description: "Put your laptop or phone on your cluster's private network by signing in on it: trust the cluster's certificate, install the app, connect it to Rasputin and sign in. Whose device it becomes, how to remove it, and what joining grants."
weight: 91
applies-to: "2026.12.1"
---

Use this page to put your own laptop, phone or tablet on the mesh, your cluster's private
network. You do it yourself, on the device, by signing in with your own Rasputin account.

Before you start:

- Your account needs access to apps and devices. An administrator gives it by setting your
  `APPS & DEVICES` to User or Administrator (see
  [Give someone access](/docs/give-someone-access/)). Until then, Profile shows
  `Available once an administrator gives you access.` where the steps would be.
- Do this **while the device is on your home network**, once for each device. The address it
  joins at, `https://<cluster-id>.local`, answers only on your home network. `<cluster-id>`
  is your cluster's own identifier.
- A device on the mesh can reach every node, every app and every other device on it.
  Rasputin has no per-device rules. See [What joining grants](#what-joining-grants).

## Do this

1. **Sign in at `https://<cluster-id>.local`** on any computer at home, and open Profile.
   Profile opens by itself if your account has no Rasputin role. Otherwise, press your name in
   the top bar.
2. **Find `ADD A DEVICE` just below `YOUR DEVICES`.** It lists the steps and commands with
   your cluster's address already filled in, so you can copy them from there. If Profile also
   has a `NETWORK` section, the `ADD A DEVICE` inside it is for Wi-Fi certificates, not the
   mesh.
3. **On the new device, follow its section below**:
   [iPhone or iPad](#iphone-or-ipad), [Mac](#mac), [Windows](#windows) or [Linux](#linux).
   Each section is complete on its own.
4. **Reload Profile.** The device appears under `YOUR DEVICES` and shows `online`.

The app you install is Tailscale. The part it connects to runs on your own control plane, so
nothing is registered with anyone else.

### iPhone or iPad

1. **Trust your cluster's certificate**, if this device hasn't opened Rasputin before. Open
   `http://<cluster-id>.local/trust` in Safari and press `DOWNLOAD CONFIGURATION PROFILE`.
2. **Install the profile** in *Settings → General → VPN & Device Management*.
3. **Turn on full trust for it** in *Settings → General → About → Certificate Trust Settings*.
   The certificate doesn't work without this step.
4. **Install Tailscale** from the App Store.
5. **Before you sign in, point the app at your cluster.** In Tailscale, open the accounts
   screen and press the menu at the top right. Under *Advanced Login Options*, choose
   *Use a custom coordination server* and enter `https://<cluster-id>.local`.
6. **Sign in with your Rasputin account** when the sign-in page opens.
7. **Confirm the device** on the page that opens after you sign in.

### Mac

1. **Trust your cluster's certificate**, if this Mac hasn't opened Rasputin before. Open
   `http://<cluster-id>.local/trust`, run the command in its `MACOS` block in Terminal, then
   quit and reopen your browser.
2. **Install Tailscale** from the App Store, and open it.
3. **Open Terminal and run the Mac command** from `ADD A DEVICE`. It looks like this:

   ```
   /Applications/Tailscale.app/Contents/MacOS/Tailscale login --login-server=https://<cluster-id>.local
   ```

4. **Sign in with your Rasputin account** when the sign-in page opens. If no page opens, open
   the address the command prints.
5. **Confirm the device** on the page that opens after you sign in.

### Windows

1. **Trust your cluster's certificate**, if this PC hasn't opened Rasputin before. Open
   `http://<cluster-id>.local/trust`, press `DOWNLOAD CERTIFICATE`, and install the file for
   *Local Machine* into *Trusted Root Certification Authorities*, as the page describes. Then
   quit and reopen your browser.
2. **Install Tailscale**, downloaded from the Tailscale website.
3. **Open Command Prompt and run the Windows command** from `ADD A DEVICE`. It looks like this:

   ```
   tailscale login --login-server=https://<cluster-id>.local
   ```

4. **Sign in with your Rasputin account** when the sign-in page opens. If no page opens, open
   the address the command prints.
5. **Confirm the device** on the page that opens after you sign in.

### Linux

1. **Trust your cluster's certificate**, if this machine hasn't opened Rasputin before. Open
   `http://<cluster-id>.local/trust` and run the command for your distribution, plus the
   Chrome or Firefox command if you use either. Then quit and reopen your browser.
2. **Decide whether it needs a subnet route.** To reach a network you approved under
   [Reach your LAN over the mesh](/docs/reach-your-lan-over-the-mesh/), add
   ` --accept-routes` to the end of the next command. Without it, the device still reaches
   your nodes and apps.
3. **Run the Linux command** from `ADD A DEVICE`. It installs Tailscale and connects it:

   ```
   curl -fsSL https://tailscale.com/install.sh | sh && sudo tailscale up --login-server=https://<cluster-id>.local
   ```

4. **Sign in with your Rasputin account**: open the address the command prints, in a browser
   on your home network.
5. **Confirm the device** on the page that opens after you sign in.

### Android

This release doesn't test or document Android.

## Details

### Whose device it is

**A device you add by signing in is yours.** It is listed under `YOUR DEVICES` in your
Profile, and an administrator sees it in Settings → `ACCOUNTS`, in your entry's `DEVICES`.
Each device shows `online`, when it was last seen, or
`Signed out. Sign in on it again to use it.`

### Removing a device

Press `REMOVE` beside it under `YOUR DEVICES`. Rasputin asks you to confirm:
`This removes the device from the private network. To use it there again, sign in on it again.`
An administrator can do the same for anyone, with `REMOVE DEVICE` in that person's
`DEVICES`.

### When someone's access ends

Each of these signs out every device the person added by signing in:

- An administrator sets their `APPS & DEVICES` to None and presses `SAVE ACCESS`.
- An administrator presses `DISABLE` or `DELETE` on their account.

To do it, Rasputin restarts the mesh's coordinator, the service your devices connect to, and
then signs each of the person's devices out. The restart also stops any join of theirs that was
still in progress.

After None or `DISABLE`, their devices stay listed as
`Signed out. Sign in on it again to use it.` Signing in again works only once they have access
again. After `DELETE`, their devices are signed out too, but stay in `Mesh → DEVICES`, where
nothing removes them. To clear them, press `REMOVE DEVICE` on each one before you delete the
account.

If the coordinator isn't answering at that moment, Rasputin shows the alert
`Some devices may still be on the private network after their owner lost access.` and finishes
the sign-out when the coordinator answers again.

A device joined with a key belongs to no one, so ending someone's access doesn't sign it
out. See [Join a device with a key](#join-a-device-with-a-key).

### Trusting your cluster's certificate on that device

**This is the most likely reason a device that looks set up correctly won't connect.** The
address the device joins at uses a certificate from your own cluster, not from a public
authority, and the app won't connect to an address it can't verify. Each device needs the certificate
once, and installing it on one device does nothing for another.

The trust page is the one you used the first time you opened Rasputin, badged
`FIRST-RUN TRUST` and headed `SECURE YOUR CONNECTION`. It has a block for each platform, and a
QR code that opens the same page on a phone. For what installing it means, and the Firefox
warning, see [Get in the first time](/docs/get-in-the-first-time/). The setup card named
`Verify PKI trust` is about a different certificate, the one that proves updates are genuine.

The certificate goes into that device's own trust store and stays until you remove it there.

### What joining grants

**The mesh is open inside.** This release has no access-control policy, so a device on the
mesh can reach every node, every subnet route you approved, and every other device on it.
That makes **who can add a device** the boundary. Everyone whose `APPS & DEVICES` is User or
Administrator can add their own devices.

The mesh carries traffic across your own networks. This release doesn't claim access from away
from home. See [What the mesh does not give you](/docs/the-mesh/#what-the-mesh-does-not-give-you).

### Join a device with a key

An administrator can still join a device with a one-time key, from `Mesh → KEYS`. Use it only
for a device that can't sign in, because a device joined this way belongs to no one:

- It isn't listed under anyone's `YOUR DEVICES`.
- Ending someone's access doesn't sign it out.
- Rasputin has no control that removes it from the mesh. Deleting its key doesn't remove it.

For an iPhone or iPad, do step 4 first. Then open Rasputin in Safari on that device and make the
key there, so you can paste it straight into the app.

To do it:

1. **Open `Mesh → KEYS` and find `ADD DEVICE`.** Give the key a name, and leave `reusable`
   unchecked, so the key works for one device only.
2. **Press `GENERATE KEY`.** A banner shows the key and a command, once only.
3. **Copy the command now**, or only the key for an iPhone or iPad. You can't show the key
   again.
4. **On the device**, trust your cluster's certificate and install Tailscale, as in its section
   above.
5. **On an iPhone or iPad, enter the key in the app**, as in
   [Enter a key on an iPhone or iPad](#enter-a-key-on-an-iphone-or-ipad). **On anything else,
   run the command, with the address filled in.** The command has the key in it, but
   `<your-rasputin-mesh-url>` is left for you: replace it with the `login server` shown in the
   Mesh header, `https://<cluster-id>.local`.

   ```
   tailscale up --login-server=https://<cluster-id>.local --auth-key=<your-key>
   ```

6. **Check `Mesh → DEVICES`.** The device appears with kind `USER` within five minutes. To see it
   sooner, press `RECONCILE`, wait a few seconds, then reload the page. An iPhone can be listed
   as `localhost`.

The expiry you choose, `1h`, `24h (recommended)` or `7d`, limits how long the key can be used
to join. It does nothing to a device that has already joined. A `reusable` key adds a device
each time someone uses it, until it expires. Only a key's name and device hint can be changed
after you make it.

#### Enter a key on an iPhone or iPad

The menu below also has its own *Use a custom coordination server*. Don't choose that one: it
opens the sign-in page and doesn't take a key.

1. **In Tailscale, open the accounts screen and press the menu at the top right.** Under
   *Advanced Login Options*, choose *Use an auth key*.
2. **Paste the key.**
3. **Turn on *Use a custom coordination server*** on the same screen, and enter
   `https://<cluster-id>.local` in the box that appears.
4. **Press *Log in*.** The device joins without opening a sign-in page.

## Troubleshooting

**Profile shows `Available once an administrator gives you access.`**
Your `APPS & DEVICES` is None. Ask an administrator to set it to User.

**`ADD A DEVICE` shows `Adding devices by signing in isn't set up on this Rasputin.`**
This Rasputin doesn't offer joining by signing in. An administrator can still
[join the device with a key](#join-a-device-with-a-key).

**The app won't connect, or says something about the certificate.**
The device doesn't trust your cluster's certificate. Open `http://<cluster-id>.local/trust` on
that device and follow its platform's block. On an iPhone or iPad, check that full trust is on
in *Settings → General → About → Certificate Trust Settings*. Installing the profile alone
doesn't trust it.

**The device isn't under `YOUR DEVICES`.**
Reload Profile. If it still isn't there, check that you signed in on the device with your own
account, and that you confirmed the device on the page after signing in.

**A device shows `Signed out. Sign in on it again to use it.`**
Your access ended at some point, or the device was signed out. Sign in on the device again.
That works only while your `APPS & DEVICES` is User or Administrator. A device that was removed
isn't listed at all.

**You see the alert `Some devices may still be on the private network after their owner lost access.`**
Rasputin couldn't reach the coordinator when someone's access ended. It finishes signing their
devices out when the coordinator answers again, and the alert clears.

**A Linux device reaches your nodes but not a subnet route.**
Run the command again with ` --accept-routes` at the end.

**You need a device that joined with a key off the mesh.**
There is no control for it in this release, and deleting its key doesn't remove it. That is a
request to make of us.
