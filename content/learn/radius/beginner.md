---
lesson: radius.beginner
---

## What you need

- **A terminal on macOS or Linux.** This lesson was tested on macOS with its built-in `openssl`
  (LibreSSL 3.3.6), and on Debian 13 with OpenSSL 3.5.10, where `sh` is `dash`. It was not tested
  on Windows (WSL, the Windows Subsystem for Linux) or on other Linux distributions.
- **`openssl`**, a tool that makes and checks keys and certificates. Type `openssl version` and
  press Return. Every Mac has it, as `LibreSSL`. Most Linux systems have it; if not, install the package `openssl`, which needs administrator rights.

Nothing else needs administrator rights, and the lab never touches your network. You do not need
Rasputin hardware, network gear, or an account anywhere.

## The idea

Most home Wi-Fi has one password that everyone shares. Anyone who knows it can join, and the
network cannot tell one person's laptop from another person's phone. To take one device off, you
change the password, then type the new one into every device that should stay.

The other way gives each person, and each of their devices, a credential of its own, checked
every time a device joins. To take one device off, an administrator withdraws its credential.
Nobody else changes anything.

Three standards make that work. **802.1X** checks a device before it gets onto a wired port or
Wi-Fi. **WPA-Enterprise** is Wi-Fi run that way. A switch or access point does not decide by
itself. It asks a server, using **RADIUS** (Remote Authentication Dial-In User Service),
the protocol network gear uses to ask "is this login valid?". The server says yes or no, and the
gear lets the device on or keeps it off. Gear asks the same question when someone logs in to the
gear itself.

802.1X carries **EAP** (the Extensible Authentication Protocol), which has several methods. With
**EAP-TLS**, a device proves itself with a **client certificate**: a file saying "this public key
belongs to this device", signed by a **certificate authority** (CA) the server trusts. The
[certificates lesson](https://rasputin.geekdojo.com/learn/certificates/beginner/) covers both.

A certificate per device beats a password in two ways. The device proves it holds its private key
without sending it, so with EAP-TLS no password crosses the air. And each device's certificate can
be taken off alone.

## A real example: Rasputin

[Rasputin](https://github.com/geekdojo/rasputin-os) is an open-source system for running a small
group of computers at home. RADIUS in it stays off until an administrator turns on
`Enable RADIUS`. People then join Wi-Fi or a wired port (802.1X, WPA-Enterprise) with a certificate
(EAP-TLS) that they create for a device from their own account. Logging in to the network gear
itself uses a separate network password that the person chooses. One device can be taken off
without touching the others.

## Try it

You will make a CA for a home network, give a laptop and a phone a certificate each, and take the
laptop off. The allowed list is this lab's own model of a server's records, not Rasputin's.

**1. Make a sandbox.**

```
mkdir radius-lab
cd radius-lab
```

`mkdir` makes an empty folder; `cd` moves you into it.

**2. Make the network's CA.** This is one long line:

```
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout ca.key -out ca.pem -days 30 -subj "/CN=Home Network CA" 2>/dev/null
```

It prints nothing. This is the certificates lesson's command, for a CA named "Home Network CA".
`2>/dev/null` hides progress lines that differ between LibreSSL and OpenSSL 3, and errors too, so
if a later step fails, check your typing.

**3. Give each device a certificate.** Paste the block whole; it writes a small script:

```
cat > device.sh <<'EOF'
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout "$1.key" -out "$1.csr" -subj "/CN=$1" 2>/dev/null
printf 'extendedKeyUsage=clientAuth\n' > "$1.ext"
openssl x509 -req -sha256 -in "$1.csr" -CA ca.pem -CAkey ca.key -set_serial "$2" -days 7 -extfile "$1.ext" -out "$1.crt" 2>/dev/null
openssl x509 -in "$1.crt" -noout -serial
EOF
```

`sh device.sh <name> <number>` makes a device's key pair, has the CA sign its certificate, and
prints its **serial**, the number a CA gives each certificate it signs.
`extendedKeyUsage=clientAuth` marks the certificate for proving a client, the kind EAP-TLS uses.
`-set_serial` chooses the serial; a real CA picks a random one, and fixing it here makes your output
match this page. Run it for both devices:

```
sh device.sh laptop 1
sh device.sh phone 2
```

```
serial=01
serial=02
```

**4. Write the allowed list, and a check.**

```
printf '01\n02\n' > allowed.txt
cat > join.sh <<'EOF'
openssl verify -CAfile ca.pem "$1.crt"
serial=$(openssl x509 -in "$1.crt" -noout -serial | cut -d= -f2)
if grep -q -x "$serial" "$2"; then
  echo "$1: let in"
else
  echo "$1: refused"
fi
EOF
```

`allowed.txt` holds one serial per line. `sh join.sh <device> <list>` does two checks.
`openssl verify -CAfile ca.pem` checks that the network's CA signed the certificate and that it
is in date. Then `cut -d= -f2` keeps the part of `serial=01` after the `=`, and `grep -q -x` looks for
that exact line in the list. Try both devices:

```
sh join.sh laptop allowed.txt
sh join.sh phone allowed.txt
```

```
laptop.crt: OK
laptop: let in
phone.crt: OK
phone: let in
```

**5. Take the laptop off.** Predict: the laptop's certificate is still signed by the CA and still
in date. What will each line say?

```
grep -v -x 01 allowed.txt > allowed-now.txt
sh join.sh laptop allowed-now.txt
sh join.sh phone allowed-now.txt
```

`grep -v -x 01` copies every line except `01` into a new file.

```
laptop.crt: OK
laptop: refused
phone.crt: OK
phone: let in
```

The laptop's certificate still passes `openssl verify`, yet the laptop is refused. A valid
certificate proves which device is asking. The server's own records decide whether that device may
join today. The phone kept its place, and nobody touched it. With one
shared password, you would have changed it on the phone too.

**6. Clean up.**

```
cd ..
rm -rf radius-lab
```

`rm -rf` deletes the folder and everything in it. It cannot be undone, so check you typed
`radius-lab`.

## Check yourself

1. In step 5, `openssl verify` printed `laptop.crt: OK`. Why was the laptop refused?
2. Ten devices share one Wi-Fi password, and a phone is lost. What do you do? What would a
   certificate per device change?
3. With EAP-TLS, why does no password cross the air?

### Answers

1. Its certificate was valid, but its serial was no longer on the allowed list. A certificate
   says who is asking; the server decides whether they may join.
2. You change the password and type it into the other nine devices. With a certificate per device,
   you take that phone's certificate off, and the other nine keep working.
3. The device proves it holds its private key by using it, and the key never leaves the device.

## Where to go next

- **Before you turn RADIUS on:** [What RADIUS exposes on your network](https://rasputin.geekdojo.com/docs/what-radius-exposes-on-your-network/),
  then [Set up RADIUS](https://rasputin.geekdojo.com/docs/set-up-radius/), in Rasputin's manual.
- **Certificates by hand:** [Why a browser warns about a private certificate authority](https://rasputin.geekdojo.com/learn/certificates/beginner/).
- **A credential that does not depend on noticing a look-alike:** [Why a passkey belongs to one name](https://rasputin.geekdojo.com/learn/passkeys/beginner/).
- **What a RADIUS exchange leaves readable:** the [intermediate lesson](https://rasputin.geekdojo.com/learn/radius/intermediate/).
