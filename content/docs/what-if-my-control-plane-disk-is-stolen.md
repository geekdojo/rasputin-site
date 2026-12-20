---
title: "What if my control-plane disk is stolen?"
description: "The control plane's disk is not encrypted. What it holds, what to change because of each item, and what setting the cluster up fresh costs."
weight: 64
applies-to: "2026.12.0"
---

Use this page if the control plane's disk (its SD card, NVMe or USB drive) has left your
hands: stolen, lost, or sold without being wiped. On every board Rasputin supports, that disk
is not encrypted, so whoever has it can read what is on it. This page lists what it holds and
what to change because of each item. It is the one place the manual covers this.

The way out is to set the cluster up fresh, as a new cluster, and then change what the old
disk exposed. Read the three sections under [Before you start](#before-you-start) before
step 1: one is for a restore instead, one is what setting up fresh costs, and one is a removal
you do on every device before anything else.

## Before you start

### If you restore from a backup instead

A restore brings back everything this page asks you to replace. If you restore from a backup
instead of following step 1, the old signing keys, the old certificate authority, the bus key,
the node tokens, the mesh state and the secret store all come back and stay. The person who
has the disk holds copies of all of them.

On that path, steps 2, 3 and 4 below are still required. Do them like this:

- **Step 2, in full.** Each person chooses a new password with `CHANGE PASSWORD` in their
  Profile, never the old one, and changes it anywhere else they used it.
- **Step 3, in this order.** Each person presses `SET UP` under `AUTHENTICATOR APP` in their
  Profile to add a new entry, then presses `REMOVE` on the old one. The restored entry keeps
  working until it is removed, and adding the new one first means it is never the last way in.
  The old entry is the one with the earlier `set up` date.
- **Step 4** as written.

Step 5 and the certificate removal below do not apply on this path, because the old
certificate authority is still the cluster's. See also
[What a restore undoes](/docs/what-a-restore-undoes/).

### What setting up fresh costs

Step 1 makes a new cluster. Nothing of the old one carries over:

- Every account is created and given access again. See
  [Get in the first time](/docs/get-in-the-first-time/) and
  [Give someone access](/docs/give-someone-access/).
- Every setting is made again. See [Settings](/docs/settings/).
- Every node is enrolled again. See [Add a node](/docs/add-a-node/). Enrolling a node again
  reflashes its drive and erases everything on it, so every app is installed again.
- Every device joins the mesh again. See
  [Add a device to the mesh](/docs/add-a-device-to-the-mesh/).

**App data can come back from the old backup disk**, if you still have that disk and its
passphrase or recovery code:

1. On the new cluster, take the disk over with `ADOPT BACKUP TARGET`. Never press
   `CLAIM BACKUP TARGET` or `DESTROY BACKUP SET` on it: both destroy its backups. See
   [Adopt, format, or destroy](/docs/set-up-backups/#adopt-format-or-destroy).
2. Install each app again from its catalog tile, under the same name it had.
3. On each one, use `DATA` → `RESTORE DATA FROM A BACKUP…`. See
   [Restoring one app's data](/docs/your-apps/#restoring-one-apps-data).

Type the passphrase or recovery code only into those dialogs.

**What doesn't come back that way:**

- An app you created from your own Compose stack has no catalog tile, so its data does not come
  back this way.
- Volumes classed `cache` or `bulk` are not restored.
- **An app whose catalog tile makes its own passwords gets new ones on the new cluster.** Its
  restored data can still expect the old ones, and then the app may not start. Immich is one:
  its restored database still has the old password, so Immich stays stopped. Restoring an app's
  data does not promise the app works afterwards.

### Remove the old certificate from every device

Do this only if you are setting up fresh, and before step 1. Every device you installed the
old cluster's certificate on still trusts it, and the person with the disk has the key behind
it. The new cluster's certificate has the same name as the old one, so remove every copy now,
before any new one is installed, and you won't have to tell them apart.

In a trust store the certificate shows as *Rasputin Mesh CA (rasputin)*, whatever your
cluster is called. On an iPhone or iPad it is the profile `Rasputin Mesh TLS CA`. Use the
removal for each way you installed it.

**macOS.** The trust page's command added the certificate to the System keychain and marked
it as trusted for every account on the Mac. Remove both, for every copy. In Terminal, in a new
empty folder:

1. Save a copy of each old certificate, one file each:

   ```
   security find-certificate -a -p -c "Rasputin Mesh CA" /Library/Keychains/System.keychain | awk '/BEGIN CERTIFICATE/{n++} {print > ("copy-" n ".pem")}'
   ```

   `-a` finds every match, `-p` prints each as text, and `-c` matches the name. The `awk` part
   writes each one to its own file: `copy-1.pem`, `copy-2.pem` and so on.
2. Remove the trust setting each one carries. It asks for your password:

   ```
   for f in copy-*.pem; do sudo security remove-trusted-cert -d "$f"; done
   ```

   `-d` removes the setting made for every account, which is the one the trust page made.
3. Delete each certificate by its SHA-1 hash, since two can share the name:

   ```
   security find-certificate -a -Z -c "Rasputin Mesh CA" /Library/Keychains/System.keychain | awk '/SHA-1/{print $NF}' | while read -r h; do sudo security delete-certificate -Z "$h" /Library/Keychains/System.keychain; done
   ```

   `-Z` prints or picks a certificate by its hash.
4. Check: this prints nothing once every copy is gone.

   ```
   security find-certificate -a -c "Rasputin Mesh CA" /Library/Keychains/System.keychain
   ```

Then delete the folder with the `copy-` files.

**Debian and Ubuntu.** Remove the file and rebuild the system's list:

```
sudo rm -f /usr/local/share/ca-certificates/rasputin-mesh-ca.crt && sudo update-ca-certificates --fresh
```

`--fresh` rebuilds the list from scratch.

**Fedora and RHEL.**

```
sudo rm -f /etc/pki/ca-trust/source/anchors/rasputin-mesh-ca.pem && sudo update-ca-trust
```

**Chrome and Chromium on Linux.** Remove both policy files the trust page wrote:

```
sudo rm -f /etc/chromium/policies/managed/rasputin-mesh-ca.json /etc/opt/chrome/policies/managed/rasputin-mesh-ca.json
```

**Firefox.** Three parts, in this order:

1. Remove the `Certificates` entry from `/etc/firefox/policies/policies.json`. If the trust
   page's command wrote that file and you never added anything to it, delete it:
   `sudo rm /etc/firefox/policies/policies.json`. If the file holds other policies too, edit it
   and remove only `"/usr/local/share/rasputin/mesh-ca.pem"` from `Certificates` → `Install`,
   keeping the rest.
2. Remove the certificate file: `sudo rm -f /usr/local/share/rasputin/mesh-ca.pem`.
3. Firefox copied the certificate into each profile's own store when it read the policy, and
   removing the policy leaves that copy in place. In each Firefox profile, open
   *Settings → Privacy & Security → View Certificates… → Authorities*, select every
   *Rasputin Mesh CA (rasputin)*, press *Delete or Distrust…* and confirm.

**iPhone and iPad.** *Settings → General → VPN & Device Management* → the profile
`Rasputin Mesh TLS CA` → *Remove Profile*.

**Windows.** The trust page says to install for *Local Machine*, but the import wizard's
default is *Current User*, so check both stores:

1. Run `certlm.msc` (the computer's store; it asks for an administrator). Open *Trusted Root
   Certification Authorities → Certificates*, right-click each
   *Rasputin Mesh CA (rasputin)* and choose *Delete*.
2. Run `certmgr.msc` (your account's store) and do the same there.

Then quit each browser on the device completely and reopen it.

## Do this

1. **Set the cluster up fresh instead of restoring it.** Flash the control plane again as a
   new cluster and follow [Get in the first time](/docs/get-in-the-first-time/). This is the
   only way to get new signing keys, a new certificate authority, a new bus key and new node
   tokens.
2. **Each person chooses a new password, never the old one**, and changes it anywhere else
   they used it.
3. **Each person deletes the old cluster's entry from their authenticator app**, then sets up
   a new one with `SET UP` in their Profile. The fresh cluster has no old entry, so there is
   nothing to `REMOVE`.
4. **Change every key you gave an app at the service that issued it**, then type the new key
   into that app's `SECRETS` field and press `SAVE`. See
   [The keys you give an app](/docs/your-apps/#the-keys-you-give-an-app-secrets).
5. **On every device that trusted the old cluster, install the new cluster's certificate**
   from its trust page, as in [Get in the first time](/docs/get-in-the-first-time/). You
   removed the old one before step 1.

## Details

### What the disk holds, and what answers each item

Storage is not encrypted on any board Rasputin supports. Everything below can be read from the
disk with no password.

| On the disk | What answers it |
| --- | --- |
| Account sign-in names and email addresses | Nothing to change |
| Passwords, stored as one-way hashes | Step 2 |
| Authenticator app setup keys, in readable form | Step 3 |
| Recovery codes, stored as hashes that can't be read back, and passkeys, stored as public keys only | Nothing to change |
| The cluster's signing keys, which vouch for every sign-in | Step 1 |
| The secret store, whose key is on the same disk, so every secret Rasputin made for an app and every key you gave an app can be read | Steps 1 and 4 |
| The cluster's certificate authority, which every device you installed it on trusts | The removal before step 1, then steps 1 and 5 |
| The bus key, which every node uses to recognize the control plane, and the node tokens, each node's credential | Step 1, enrolling every node again |
| The mesh state: the private network's own records and keys | Step 1, every device joining again |
| The seed Rasputin makes app passwords from | Step 1 |

**Other disks.** A compute node's disk and a backup disk hold other things. See
[The secret store: what it protects, and what it does not](/docs/set-up-backups/#the-secret-store-what-it-protects-and-what-it-does-not).

## Troubleshooting

**Firefox still trusts the old cluster after the removal.**
The policy is still in place, or a profile still holds its copy. Check that
`/etc/firefox/policies/policies.json` no longer names `/usr/local/share/rasputin/mesh-ca.pem`,
then delete the certificate in every profile's *Authorities* list again.

**An app installed again on the new cluster won't start after its data was restored.**
Its tile made new passwords on the new cluster, and the restored data still expects the old
ones. Restoring that app's data does not fix this. See
[What setting up fresh costs](#what-setting-up-fresh-costs).
