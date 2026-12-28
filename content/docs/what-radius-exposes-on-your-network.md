---
title: "What RADIUS exposes on your network"
description: "Turning on RADIUS lets people sign in to Wi-Fi, wired ports and network gear with their Rasputin account. What that leaves readable on your network, what it can lock out, and what you can do about each."
weight: 16
applies-to: "2026.12.1"
---

Read this before you turn on `Enable RADIUS`. It lists what you accept when you do: what
crosses your network readable, and what RADIUS can lock out.

## Do this

1. **Make the secret for each device on UDP with `GENERATE`**, and never give two devices the
   same secret.
2. **Keep every network device's configuration backup as secret as a password.** It holds that
   device's secret.
3. **Register a device on RadSec (RADIUS inside TLS) when its own manual says it offers RadSec.**
   The console registers devices on UDP only, so a RadSec device is registered through Rasputin's
   API. Unless you give it a custom profile there, it gives the same gear access as a device you
   register in the console.
4. **Put your gear's management addresses on a segment only administrators can reach.** That
   segment must still reach the control plane's LAN address on UDP 1812 and 1813 (and TCP 2083
   for RadSec gear), and accept UDP 3799 from it.
5. **Keep each device's own administrator login set as its fallback login method.** You change the
   device's settings through it, with RADIUS off, and your gear's manual says how to set it.
6. **Leave the switch ports and Wi-Fi that Rasputin's own nodes use outside RADIUS.**
7. **Leave `Allow network passwords for Wi-Fi` off** unless a device can't hold a certificate.

## Details

### What Rasputin does about it

- `GENERATE` gives each device its own random secret of 16 characters. A secret you paste
  instead must be 16 to 128 characters long.
- Every login request must carry a Message-Authenticator, a keyed check over the whole packet.
  No device is exempt.
- A request from an address you haven't registered gets no answer.
- RADIUS listens only on the control plane's LAN addresses.
- No request is passed on to another server.
- No log holds a user name or a password. For each decision, Rasputin records the outcome, the
  device and an account id that doesn't name the person.
- A device registered on RadSec sends its requests inside TLS on TCP 2083
  ([RFC 6614](https://www.rfc-editor.org/rfc/rfc6614)), and Rasputin opens that port only while
  at least one such device exists. RadSec gear gets a certificate of its own and uses the fixed
  secret the standard sets, so step 1 applies to devices on UDP only.

### What crosses your network readable

Over UDP, RADIUS hides only the password, and every other part of a request crosses readable
([RFC 2865](https://www.rfc-editor.org/rfc/rfc2865)). A recording of the traffic between your
gear and the control plane shows:

- the user name, and the MAC address of the device signing in;
- every other detail in the request, such as the switch port or access point it came from;
- the answer: let in, or refused;
- the session start and stop messages, which cross the same way on UDP 1813;
- any sign-off message Rasputin sends on UDP 3799, which asks the gear to end a person's
  network session.

### What hides a gear password, what undoes it, and what it opens

When someone signs in to a switch, access point or firewall, the gear sends their network
password to RADIUS. That is a separate password each person sets in their Profile for gear and
password Wi-Fi. Over UDP, that password is hidden only by MD5, keyed on the device's
shared secret.

The device keeps its secret in its own configuration, so a backup of that configuration can
hold it.

A recorded request and its answer are enough to test guesses at the secret offline, away from
your network. So a recording alone exposes a secret that can be guessed. When devices share a
secret, one device's leaked configuration backup exposes the recordings of every device that
uses it. That is why step 1 makes each device's secret with `GENERATE`.

A network password is not the person's account password. A recovered one opens gear with that
person's gear access (read-only, on gear you register in the console), and password Wi-Fi if you
allow it, but never the console or any app. If the person has no gear access, it opens no gear
login at all. A person who reuses their account password's text as their network password
exposes their account password too, so tell people to choose a network password they use nowhere
else.

A recording plus the device's secret, learned at any later time, gives the password back.
Changing the secret afterwards does not protect recordings made before the change.

### Wi-Fi with a certificate, and Wi-Fi with a password

Wi-Fi with a per-device certificate (802.1X with EAP-TLS) keeps the credential exchange inside
TLS, so a recording shows only the outer details listed above. Password Wi-Fi carries the
network password inside a TLS tunnel too.

Password Wi-Fi is off by default, and `Allow network passwords for Wi-Fi` turns it on. While it
is on, a device that doesn't check the name on the server's certificate can hand the password to
an access point that uses the same Wi-Fi name.

### What RADIUS can lock out

Turning on `Enable RADIUS` changes nothing on your network until you point gear at it, and it
shows no warning. Turning off a running RADIUS shows one warning:
`Disabling RADIUS will disable login capabilities for any service currently pointing to this RADIUS server.`

While the identity service (the part of the control plane that holds accounts) is down or
restarting, updates and backups of the control plane included, RADIUS gives gear logins no
answer. New joins are refused, or pause until it is back, and sessions already running
continue.

For gear you register in the console, read-only is the most gear access RADIUS gives anyone, a
Rasputin Administrator included. A custom profile, set for a device through Rasputin's API, can give more.
RADIUS refuses every gear login without gear access, the gear's own administrator login among
them. Gear set up with its own login as a fallback uses that login only when RADIUS gives no
answer, never when RADIUS refuses. So while RADIUS answers, nobody can change the settings of gear
you register in the console when it asks RADIUS first.

To change that gear's settings, turn off `Enable RADIUS`. RADIUS then stops listening and gives
the gear no answer, so the gear's own administrator login works again where it is set as the
fallback (step 5). As the warning says, every login that goes through RADIUS stops until you
turn it back on. Gear without that fallback has no way in while RADIUS is off or gives no answer,
so its settings can be changed only after a factory reset.

RADIUS on the switch ports or Wi-Fi that Rasputin's own nodes use can keep the cluster off its
own network while RADIUS restarts.

After 5 wrong network passwords in a row, each further attempt waits before RADIUS checks it:
30 seconds at first, doubling with each wrong password after that, up to an hour. An attempt during
a wait is refused even when the password is right, and a refusal never sends gear to its own
fallback login. After 100 wrong passwords that RADIUS checked, that person's network password
turns off. A correct password after the wait resets the count. Anyone who reaches a gear login
page, or password Wi-Fi, can cause both the waits and the turn-off. Web sign-in and certificate
Wi-Fi are untouched. When the password turns off, a warning alert names the person, and they
restore it by setting a new one under `NETWORK PASSWORD` in their Profile.

When you remove someone, or take their access away, their next sign-in is refused at once. A session
that is already open can stay open. Gear that Rasputin can't send sign-off messages to keeps a
network session, on Wi-Fi or a wired port, for up to seven days. Rasputin doesn't end a switch's
web login that it can't track. That login stays open until the person signs out or the switch's
own session timeout ends it.

Whether gear can reach RADIUS at all depends on where it sits:

- Gear on the cluster's own segment reaches RADIUS in every deployment mode.
- Under *Join my existing network*, gear on another VLAN reaches RADIUS only if your own network
  passes UDP 1812 and 1813 (and TCP 2083 for RadSec gear) to the control plane, and UDP 3799
  back from it.
- *Rasputin runs my internet connection* has no other segment for gear to sit on.
- Under *Give Rasputin its own protected network to learn on*, gear on your household's main
  network can't reach RADIUS.

Reflashing the control plane without a restore voids every Wi-Fi certificate, and each person
issues new ones for their devices.

## Troubleshooting

### No one can change a switch's settings while it uses RADIUS

On a switch you register in the console, RADIUS gives read-only access at most, and refuses the
switch's own administrator login. Turn off `Enable RADIUS`, sign in with the switch's own
administrator login where it is set as the fallback (step 5), and turn `Enable RADIUS` back on
when you're done. That sign-in can take half a minute, while the switch's request to RADIUS
times out. A switch without that fallback can have its settings changed only after a
factory reset.

### No one can sign in to a switch while the control plane updates

The update restarts the identity service, and RADIUS gives the switch no answer until it is
back. Use the switch's own administrator login, where it is set as the fallback (step 5). A
switch without that fallback lets you in again once RADIUS answers.

### New devices can't join Wi-Fi for a moment during an update or backup

An update or a backup restarts the identity service, and new joins pause until it is back.
Devices already on Wi-Fi stay on. Join again once it finishes.

### Someone's network password stopped working

Either their attempts are in a wait, or their network password is turned off. Anyone who reaches
a gear login page, or password Wi-Fi, can cause both.

After 5 wrong passwords in a row, each further attempt waits up to an hour before it is checked,
and an attempt during a wait is refused even when the password is right. The gear doesn't offer
its own login on that refusal. Wait up to an hour, then type the right password once. That resets
the count.

If a warning alert names the person, 100 wrong passwords turned the password off. They set a new
one under `NETWORK PASSWORD` in their Profile.
