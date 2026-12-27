---
lesson: radius.intermediate
---

## What you need

- **The beginner lesson,** [What RADIUS, 802.1X and WPA-Enterprise are for](https://rasputin.geekdojo.com/learn/radius/beginner/),
  and the certificates beginner lesson, [Why a browser warns about a private certificate authority](https://rasputin.geekdojo.com/learn/certificates/beginner/).
- **A terminal on macOS or Linux.** The lab was run on macOS with its built-in `openssl`
  (LibreSSL 3.3.6), and on Debian 13 with OpenSSL 3.5.10, where `sh` is `dash`. Windows (WSL) and
  other Linux distributions were not tested.
- **`openssl`**, plus `sh`, `od`, `tr`, `fold`, `paste`, `head` and `cat`, which every Mac and
  Linux system has. Type `openssl version` and press Return. Every Mac has it, as LibreSSL. On
  Linux, if it is missing, install the package `openssl`, which needs administrator rights.
  Nothing else needs them.

Nothing in the lab touches your network. You do not need Rasputin hardware or network gear.

## The situation

[Rasputin](https://github.com/geekdojo/rasputin-os) runs a small group of computers at home, and
can act as the RADIUS server for its owner's network gear. In RADIUS, the gear (a switch, access
point or firewall) sends the server an **Access-Request**. The server answers **Access-Accept**, **Access-Reject**, or **Access-Challenge**, which asks the
person for something more. Each device shares a **secret** with the server. Rasputin generates one
of 16 characters, or takes a pasted one of 16 to 128.

**Message-Authenticator** is a keyed hash over the packet, made with that secret. Without it, a
reply can be forged (the Blast-RADIUS flaw, CVE-2024-3596). Rasputin requires it on every request,
with no per-device override, and sends no reply to a request without it.

Gear logins and Wi-Fi use RADIUS differently. A gear login uses **PAP** (the Password
Authentication Protocol): the gear forwards the typed password, hidden with the shared secret.
Wi-Fi uses a device certificate inside TLS (EAP-TLS), the encryption under HTTPS. Access is
granted per person, by grants of its own (`Join the network`, and gear access of none or
read-only), kept apart from the roles in Rasputin's own web console.

Most gear speaks RADIUS only over **UDP**, and over UDP nothing is encrypted. Every decision below
starts from that.

## The decision, and what lost

Rasputin's records, internal design documents, make three choices.

**Accept UDP rather than refuse it.** Rasputin's own rules say all data is encrypted in transit,
and the record of the exception for RADIUS says: *"Refusing UDP would leave out most of the gear
customers own."* It also says that is unverified against any gear list. The alternative, accepting
only **RadSec** (RADIUS over TLS, on TCP port 2083), lost on that count. UDP is narrowed instead:
only registered devices are answered, and others go unanswered; only the home-network (LAN)
addresses of the control plane, the computer that runs Rasputin's server, listen; a device that
supports RadSec is registered on it, and port 2083 opens only while one exists; proxying is off;
authentication logging is off; and each device has its own secret.

**Choose the EAP method.**

| Method | Decision | Why |
|---|---|---|
| EAP-TLS, a certificate per device | Always on | No password over the air; one device can be revoked alone. |
| EAP-TTLS/PAP, a password inside TLS | An administrator's opt-in, off | A look-alike network can collect passwords from devices that skip the server-name check ([password Wi-Fi](https://rasputin.geekdojo.com/docs/what-radius-exposes-on-your-network/#wi-fi-with-a-certificate-and-wi-fi-with-a-password)). |
| PEAP-MSCHAPv2 | Not built | It needs the NT hash, an unsalted hash of the password that works as well as the password. |

**Stay silent rather than answer from a cache.** Every request is decided from the person's
account, read live. No cached grants answer during an outage; the record rejects them because
*"grants must stay live for revocation"*. When Rasputin cannot decide, it sends no reply and
accepts nothing. A real refusal is an Access-Reject, and a refusal never sends gear to its own
login. Gear such as NETGEAR's M4250, per its manual, falls back to its own login only when RADIUS
gives no answer. Through RADIUS, Rasputin gives gear access of read-only at most, so nobody changes
gear settings that way. Changing them needs the gear's own login, which it reaches only when RADIUS
gives no answer: during an outage, or once you turn off `Enable RADIUS`. So keep that login.

## What it cost

**UDP.** Over UDP, attributes such as the user name and the device's MAC address (its network
card's hardware address) cross in the clear. A password is hidden only by an MD5 construction keyed
with the shared secret (RFC 2865 §5.2). Disconnect-Messages, which ask gear to end a session, cross UDP too. A
recording of a gear login, plus the secret learned later, gives the password back. The manual's
[risks page](https://rasputin.geekdojo.com/docs/what-radius-exposes-on-your-network/) states each
of these for the person who runs Rasputin.

**Silence.** An outage of the identity service, which holds the accounts, pauses new joins, and
so do updates that restart it.

**Sessions already running.** Taking someone's access away refuses their next sign-in at once, but a session that is already open can outlast it. Wi-Fi on gear without Disconnect-Message keeps it for up to seven days. A switch's web page that Rasputin can't end, such as the Netgear M4250's, keeps it until the person signs out or the switch's own timeout ends it ([what RADIUS can lock out](https://rasputin.geekdojo.com/docs/what-radius-exposes-on-your-network/#what-radius-can-lock-out)).

## What Rasputin does not do here

It gives no per-vendor setup, does not assign VLANs, and does not build PEAP.

## Try it

This lab shows decision 1 from the exposure side: what the UDP hop Rasputin accepts reveals for a
typed password (option A, a gear login over PAP), against the same hop under EAP-TLS (option B). It
does not show the cost of refusing UDP, which is gear that cannot join at all.

**1. Make a sandbox, and two helpers.**

```
mkdir udp-lab
cd udp-lab
cat > hex.sh <<'EOF'
od -An -v -tx1 "$1" | tr -d ' \n'
echo
EOF
cat > xor.sh <<'EOF'
printf '%s\n' "$1" | fold -w2 > a.tmp
printf '%s\n' "$2" | fold -w2 > b.tmp
paste -d ' ' a.tmp b.tmp | while read x y; do
  printf '%02x' $(( 0x$x ^ 0x$y ))
done
echo
rm a.tmp b.tmp
EOF
```

`sh hex.sh <file>` prints a file as hex: `od -An -v -tx1` writes one byte per pair of digits, and
`tr` removes the spaces and line breaks. `sh xor.sh <hex> <hex>` combines two equal-length hex
strings byte by byte with XOR (exclusive or), which flips the bits of one wherever the other has
a 1. `fold -w2` splits each string into bytes, and `paste` lines them up.

**2. Option A: the gear hides a typed password.** RFC 2865 §5.2 pads the password with zero
(NUL) bytes to 16, then XORs it with MD5 of the shared secret followed by the request's
**authenticator**, 16 random bytes the gear picks for each request.

```
printf 'alex' > user.txt
printf 'hunter2-gear' > padded.bin
head -c 4 /dev/zero >> padded.bin
printf 'gear-closet-7Kq2xW9p' > secret.txt
openssl rand 16 > auth.bin
cat secret.txt auth.bin | openssl dgst -md5 -binary > key.bin
sh xor.sh "$(sh hex.sh padded.bin)" "$(sh hex.sh key.bin)" > hidden.txt
```

`hunter2-gear` is 12 bytes, so `head -c 4 /dev/zero` adds four NUL bytes. `cat` joins the secret
and the authenticator, and `openssl dgst -md5 -binary` hashes them.

**3. What a recording holds.**

```
echo "User-Name: $(cat user.txt)"
sh hex.sh auth.bin
cat hidden.txt
```

```
User-Name: alex
19503d545e85eedc48a353f317937219
dde259d41b3d077a62340a53173c6e10
```

The second line is the authenticator and the third is the hidden password, the request's
`User-Password`. Both change on every run, because `openssl rand` picks a new authenticator.
`User-Name: alex` stays the same: the name crosses as plain bytes.

**4. Learn the secret later.** Predict: with the recording and the secret, can you get the
password back? With a wrong secret?

```
cat secret.txt auth.bin | openssl dgst -md5 -binary > later.bin
sh xor.sh "$(cat hidden.txt)" "$(sh hex.sh later.bin)"
printf 'wrong-guess' | cat - auth.bin | openssl dgst -md5 -binary > guess.bin
sh xor.sh "$(cat hidden.txt)" "$(sh hex.sh guess.bin)"
```

```
68756e746572322d6765617200000000
4d84def455eba022bb751524e7325480
```

The first line is the same on every run and on both platforms: `hunter2-gear` in hex, then the four
`00` padding bytes. XOR with the same value twice gives back the start. The second line, from the
wrong secret, is noise and changes on every run. The hiding is only as strong as the secret, and a
recording made today can be read by anyone who later learns that secret, even after the secret is
changed.

**5. Option B: a device proves itself with a key.** EAP-TLS runs inside TLS, anchored by the
network's CA; this step models only its proof, a signature over a fresh random challenge.

```
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout phone.key -out phone.crt -days 7 -subj "/CN=phone" 2>/dev/null
openssl x509 -in phone.crt -noout -pubkey > phone.pub
openssl rand 16 > challenge.bin
openssl dgst -sha256 -sign phone.key -out answer.sig challenge.bin
sh hex.sh answer.sig
openssl dgst -sha256 -verify phone.pub -signature answer.sig challenge.bin
```

The first line makes the phone's key pair and certificate, as in the beginner lesson, and the
second takes the public key out of the certificate. `-sign` signs the challenge with the private
key, and `-verify` checks the signature with the public key.

```
3044022073bff98e279be9c79548d8f5ed9580b218bda9ff44996e65cdb0f985c9425fd102200379081072d7923034385cd91d8b8136143126064c1d5cb5dc8464ec07a88035
Verified OK
```

The signature changes on every run, and its length can differ by a byte or two. `Verified OK`
does not change.

**6. Replay the recording.** Predict: the server sends a new challenge, and someone replays the
old signature.

```
openssl rand 16 > challenge.bin
openssl dgst -sha256 -verify phone.pub -signature answer.sig challenge.bin
```

LibreSSL prints:

```
Verification Failure
```

OpenSSL 3 prints:

```
2080DA9DFFFF0000:error:030000EA:digital envelope routines:EVP_DigestVerifyFinal:provider signature failure:../crypto/evp/m_sigver.c:703:ECDSA digest_verify_final:
Verification failure
```

The 16 hex digits before `:error:` change on every run; the rest of both lines stays the same.
The recorded signature proves nothing about a new challenge, and the private key never left the
phone. Option A's recording holds a password that the secret unlocks; option B's holds nothing
anyone can reuse.

**7. Clean up.**

```
cd ..
rm -rf udp-lab
```

## Check yourself

1. In step 4, why did the right secret give back the password, trailing zeros and all?
2. What breaks if one shared secret is copied onto every switch, and one switch's configuration
   backup leaks?
3. Why does Rasputin send no reply, rather than an Access-Reject, when it cannot reach the
   person's account?
4. In step 6, what did the replayed signature lack?

### Answers

1. The hidden value is the padded password XOR a key made from the secret and the authenticator.
   Anyone with both rebuilds the key, and XOR with it undoes the hiding.
2. That secret unlocks the passwords in every recording from every switch, not just one.
3. Gear such as NETGEAR's M4250 falls back to its own login only on no answer, never on a reject,
   so silence keeps that way in while nothing is accepted.
4. A signature over the new challenge. Only the phone's private key can make one.

## Where to go next

- **What an administrator accepts by turning RADIUS on:** [What RADIUS exposes on your network](https://rasputin.geekdojo.com/docs/what-radius-exposes-on-your-network/),
  in Rasputin's manual.
- **The basics again:** [the beginner lesson](https://rasputin.geekdojo.com/learn/radius/beginner/).
- **The code:** the RADIUS service in
  [`api/internal/radius`](https://github.com/geekdojo/rasputin-control-plane/tree/main/api/internal/radius)
  in the public `rasputin-control-plane` repository.
