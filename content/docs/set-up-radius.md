---
title: "Set up RADIUS for Wi-Fi and network gear"
description: "Turn on RADIUS so people join Wi-Fi and wired ports, and sign in to switches, access points and firewalls, with their Rasputin account: registering gear, giving network access, Wi-Fi certificates, network passwords, and what stays read-only."
weight: 93
applies-to: "2026.12.1"
---

Use this page to turn on RADIUS, so people join your Wi-Fi and wired ports, and sign in to your
switches, access points and firewalls, with their Rasputin account. RADIUS is the standard way
Wi-Fi access points, switches and firewalls ask a server whether to let someone in.

Before you start:

- Read [What RADIUS exposes on your network](/docs/what-radius-exposes-on-your-network/)
  first. It lists what you accept when you turn RADIUS on.
- Keep the switch ports and Wi-Fi that Rasputin's own nodes use outside RADIUS. See
  [What to keep outside RADIUS](#what-to-keep-outside-radius).
- Keep one wired port or Wi-Fi network that doesn't ask RADIUS, so you can still reach
  Rasputin to turn RADIUS off.
- In each device, keep its own administrator login set as its fallback. The device's manual
  says how.
- The first administrator starts with no network access. An administrator can give network
  access to anyone, themselves included, as in
  [Give people network access](#give-people-network-access).

## Do this

### Turn on RADIUS and register your gear

1. **Open Settings → `ACCOUNTS` → `SIGN-IN POLICY` and turn on `Enable RADIUS`.** It is off by
   default, and turning it on asks nothing.
2. **Open the `RADIUS` tab**, which shows only while RADIUS is on, and copy `ADDRESS`, `PORTS`
   and `CERTIFICATE NAME`.
3. **Under *Join my existing network* only, reserve that address in your router**, as the tab
   says.
4. **Under `DEVICES`, press `ADD A DEVICE`.** The console registers devices over UDP.
5. **Give the device a name and its address, and tick `Gear sign-in`,
   `Wi-Fi and port access`, or both.**
6. **Press `GENERATE`, which copies the secret, then press `ADD`.**
7. **In the gear, enter the address and ports, and paste the secret.**
8. **Fill in `WI-FI NAMES`, one per line, and press `SAVE WI-FI NAMES`.**

### Give people network access

1. **For someone under `WAITING FOR ACCESS`, use `GIVE ACCESS`.** While RADIUS is on,
   `Join the network` is already ticked there.
2. **Under `GEAR ACCESS`, choose `None` or `Read-only`.**
3. **For someone who already has access, yourself included, open their row under `PEOPLE` in
   Settings → `ACCOUNTS`.**
4. **In `NETWORK`, set the same choices and press `SAVE NETWORK ACCESS`.**
5. **When you give yourself access you don't have yet, sign in again when asked.** Taking your
   own access away doesn't ask you to sign in again, but it signs you out of the console and
   your apps.

### Put a device on Wi-Fi with a certificate

The person does this in their own Profile, which their name in the top bar opens.

1. **In Profile → `NETWORK` → `WI-FI CERTIFICATES`, find `ADD A DEVICE`.** This is not the
   mesh's `ADD A DEVICE`, which is for [Add a device to the mesh](/docs/add-a-device-to-the-mesh/).
2. **Choose the platform, then type a name and an import password of at least 8 characters.**
3. **Press `ADD`, and sign in again when asked.**
4. **Press `DOWNLOAD`.** `Your new certificate is ready to download once.` means the file
   downloads only once.
5. **Open the file on the device and type the import password.**

Apple, Windows and Linux are the only platforms. What the device then needs:

- The Apple file already carries the device's certificate, this system's certificate, the server
  name and the Wi-Fi names.
- A Windows or Linux file holds only the device's own certificate. That device also needs this
  system's certificate, as in
  [What installing the certificate actually establishes](/docs/get-in-the-first-time/#what-installing-the-certificate-actually-establishes).
- Its Wi-Fi network must use certificate sign-in (EAP-TLS) and check the server name
  `radius.<cluster-id>.internal`. `<cluster-id>` is your cluster's own identifier, and
  `CERTIFICATE NAME` on the `RADIUS` tab shows the whole name.

### Sign in to gear with a network password

Don't use your Rasputin account password as your network password. Gear sees the network
password each time you sign in to it.

1. **In Profile → `NETWORK PASSWORD`, type 15 to 64 characters and press `SET`** (or `CHANGE`,
   if one is set already).
2. **Sign in again when asked.**

A network password needs gear access Read-only, or `Join the network` while
`Allow network passwords for Wi-Fi` is on. Profile says:
`After 100 wrong tries in a row this password is turned off. Set a new one to turn it back on.`
The waits before that are in
[What RADIUS can lock out](/docs/what-radius-exposes-on-your-network/#what-radius-can-lock-out).

## Details

### What to keep outside RADIUS

If a switch port or Wi-Fi network that a Rasputin node uses asks RADIUS, the cluster can lose its
own network while RADIUS restarts. So leave those ports and that Wi-Fi network out of RADIUS in
your gear's settings. Rasputin doesn't list its nodes' hardware addresses, so you pick them out
by the switch port each node is plugged into and the Wi-Fi network it joins.

Keep at least one wired port or Wi-Fi network outside RADIUS as well, for reaching the console if
RADIUS stops answering. The `RADIUS` tab ends with the same advice for gear:
`Keep each device's own admin login: if Rasputin can't answer, that is how you get back in.`

### New joins pause during an update

RADIUS gives no answer while the part of the control plane that holds accounts is stopped:

- A control-plane update pauses new joins twice: while the sign-in data is copied, then while the
  control plane restarts.
- A backup pauses them once, while the sign-in data is copied.
- Devices already joined stay on.
- Gear gets no answer meanwhile, so its own login works only where it is set as the fallback.
  Gear without that fallback has no way in until RADIUS answers again.

### Gear access is read-only

For gear you register in the console, read-only is the most gear access RADIUS gives anyone, a
Rasputin Administrator included. A custom profile, set for a device through Rasputin's API, can give more.
When RADIUS refuses a login, the gear never falls back to its own login.

To change a device's settings, turn off `Enable RADIUS`. It warns
`Disabling RADIUS will disable login capabilities for any service currently pointing to this RADIUS server.`
and goes through when you press `CONFIRM`. The gear's own login then works only where it is set
as the fallback, and signing in with it can take a while: on one switch it took about 25 seconds.
See
[What RADIUS can lock out](/docs/what-radius-exposes-on-your-network/#what-radius-can-lock-out).

### Password Wi-Fi

Password Wi-Fi is off by default, and `Allow network passwords for Wi-Fi` on the `RADIUS` tab
turns it on. While it is on, a device that doesn't check the server name can hand its network
password to a look-alike Wi-Fi network. See
[Wi-Fi with a certificate, and Wi-Fi with a password](/docs/what-radius-exposes-on-your-network/#wi-fi-with-a-certificate-and-wi-fi-with-a-password).

### Taking network access away

- `REVOKE` beside a Wi-Fi certificate ends that one certificate.
- `CLEAR` beside another person's network password removes it. It is in their row under
  `PEOPLE`.
- `SAVE NETWORK ACCESS` after changing a person's choices in `NETWORK` changes their access,
  your own included.

Taking access away, or disabling the person, refuses their next sign-in at once. A sign-in
that is already open can stay open. On a Netgear M4250, Rasputin sends the switch nothing, so the
person stays signed in to its web page until they sign out or the switch's own session timeout
ends it.

## Troubleshooting

**Profile has no `NETWORK`.**
The person has no network access yet. Give it in their row under `PEOPLE` in Settings →
`ACCOUNTS`, as in [Give people network access](#give-people-network-access). That includes your
own row.

**`A network password must be at least 15 characters.`**
Type a longer one.

**`This network password is too long for network gear. Use at most 64 characters, or fewer if it has accented letters or symbols.`**
Type a shorter one, or one with fewer accented letters and symbols.

**`An import password must be at least 8 characters.`**
Type a longer import password.

**A shared secret is refused.**
The sentence beside it says why:

- `A shared secret must be at least 16 characters.`
- `A shared secret must be at most 128 characters.`
- `A shared secret can use only letters, digits and printable symbols other than spaces, quotation marks, backslashes, $ and %.`
- `That shared secret is too common. Choose another.`

Press `GENERATE` for one that passes.

**`MOVED: this device may still point at the control plane's old address.`**
The control plane's address changed. Put the new `ADDRESS` from the `RADIUS` tab in the device.
Some devices don't let you edit a RADIUS server's address. On those, add a new RADIUS server
with the new address and the same secret, then delete the old one. The console never shows a
saved secret again. If you don't have it, press `EDIT` in the device's row, then `GENERATE`,
which copies a new secret, then `SAVE`, and use that secret in the new server entry. The line
goes once someone signs in through the device again.

**`RADIUS is enabled but not running.`**
RADIUS is on but isn't answering gear. The `RADIUS` tab shows `NOT RUNNING` with the reason
beside it. See [Respond to an alert](/docs/respond-to-an-alert/).

**A network password stopped working.**
Its attempts are in a wait, or it is turned off. See
[What RADIUS can lock out](/docs/what-radius-exposes-on-your-network/#what-radius-can-lock-out).
