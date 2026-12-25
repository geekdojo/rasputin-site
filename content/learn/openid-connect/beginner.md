---
lesson: openid-connect.beginner
---

## What you need

Nothing beyond reading. This lesson has no hands-on section: nothing to install or run, and no
account, Rasputin hardware or Rasputin code needed.

## The idea

An identity provider checks who you are and tells an app. **OpenID Connect** is the most common
standard for how that telling works on the web. It names the parties and the steps, so any app
can work with any identity provider that follows it.

The parties:

- The **client** is the app you want to use. Before it can ask anything, it is registered with
  the identity provider under a name of its own, its **client ID**.
- The **issuer** is the identity provider. It is named by a web address, and it publishes the
  keys it signs with at a known place under that address.

A sign-in runs in four steps.

1. **The redirect.** You open the app. It has no idea who you are, so it sends your browser to
   the issuer's sign-in page, with a note saying which client is asking and where to send you
   back.
2. **The sign-in.** You prove who you are on the issuer's page: a password, a passkey, a second
   step. The app is not involved, and can't see what you type.
3. **The code.** The issuer sends your browser back to the app with a **code** in the address: a
   one-time ticket, good for a minute or so.
4. **The exchange.** The app takes the code and, directly and not through your browser, hands it
   to the issuer. Only now does the issuer give the app the result: an **ID token**.

An **ID token** is a signed statement with four facts the app must check:

- the **issuer** that wrote it;
- the **subject**, the account it is about;
- the **audience**, the client it was written for;
- the **expiry**, after which it is worthless.

The app checks the signature against the issuer's published keys, then checks the four facts.
Only then does it believe the token. Once it does, it starts its own **session**: its own memory,
usually a cookie, that you have signed in. The session belongs to the app, and ends when the app
ends it.

## A real example: Rasputin

[Rasputin](https://github.com/geekdojo/rasputin-os), an open-source system for running a small
group of computers at home, has a web console that is an OpenID Connect client of the cluster's
own sign-in page, at `sso-<cluster-id>.local`. It asks for a full sign-in every time, even when
the sign-in page already knows you. It checks the ID token once, then keeps its own console
session. Rasputin's design states the rule plainly: *"The console keeps no token."* It holds none
of the identity provider's tokens, only its own session. The
[sign-in code](https://github.com/geekdojo/rasputin-control-plane/tree/v2026.12.0/api/internal/auth)
is public.

## What happens when something goes astray in a sign-in

### The password never reaches the app

Picture the four steps as a trip your browser makes. It leaves the app, visits the issuer, and
comes back carrying a code. The password was typed during the visit, on the issuer's page, and
stayed there.

Suppose the app is badly written and logs every request it receives. Its logs show the code, and
later its exchange with the issuer. They can't show your password, because no request to the app
ever carried it. That is the first surprise of OpenID Connect: the app that signs you in is the
one party that never learns your secret.

### A code copied from the address bar

For a moment after step 3, the code sits in your browser's address bar. Suppose someone copies
it: it ends up in a screenshot, in a shared browser history, or in a link pasted into a chat.

They try to use it. They send it to the issuer and ask for an ID token. The issuer refuses.

1. A code is given only to the client that asked for it. The issuer checks who is exchanging it.
2. With the common protection called **PKCE**, the app made a random secret before step 1 and
   sent the issuer only a fingerprint of it. To exchange the code, the app must show the secret
   itself. It never left the app, so the copier doesn't have it.
3. A code works once. If the app has already exchanged it, it is spent.

So the code is useless to anyone but the app that asked for it, even though it passed through
the most visible place in your browser. The protection doesn't depend on the code staying
hidden.

### A token meant for another app

Now suppose two apps, A and B, trust the same issuer. You sign in to A, and A receives an ID token
whose audience is A. Someone gets hold of that token and presents it to B, hoping B will sign
them in as you.

B checks the token. The signature is valid: the issuer really wrote it. The subject is a real
account. The expiry hasn't passed. Then B reads the audience. It says A, and B's client ID is not
A. B refuses.

A token is a statement made to one app. Every other app that checks the audience, as the standard
requires, treats it as a letter addressed to someone else. That is why the audience is one of the
four facts: without it, any token from a shared issuer would open every app that trusts it.

### Signing out of the app

Finally, sign out of an app. The app ends its own session: its cookie stops working. The issuer
may still remember you, which is why some apps sign you straight back in. An app that asks for
a full sign-in every time doesn't rely on that memory: each visit to the issuer asks you to prove
who you are again.

## Check yourself

1. During an OpenID Connect sign-in, which party sees your password: the app, the issuer, or
   both?
2. A sign-in code leaks from the address bar. Why can't the person who copied it sign in as you?
3. App B receives a valid, unexpired ID token signed by the issuer it trusts. Why might it still
   refuse it?

### Answers

1. Only the issuer. You type the password on the issuer's page, and the app receives a code and
   then an ID token, never the password.
2. The issuer gives the token only to the client that asked for the code, which must also prove
   it holds the secret it made before the sign-in. A code also works only once.
3. Its audience names a different app. A token is written for one client, and every other client
   that checks the audience refuses it.

## Where to go next

- **The sign-in on a cluster:** [Get in the first time](https://rasputin.geekdojo.com/docs/get-in-the-first-time/),
  in Rasputin's manual.
- **Signing out:** [Finding your way around](https://rasputin.geekdojo.com/docs/finding-your-way-around/)
  shows where `SIGN OUT` is.
- **What a reset ends:** [Forgot your password](https://rasputin.geekdojo.com/docs/forgot-your-password/#what-each-path-changes)
  explains why your other sign-ins end.
- **Before this lesson:** [What an identity provider does](https://rasputin.geekdojo.com/learn/identity-providers/beginner/).
