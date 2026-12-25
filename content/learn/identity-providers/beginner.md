---
lesson: identity-providers.beginner
---

## What you need

Nothing beyond reading. This lesson has no hands-on section: nothing to install or run, and no
account, Rasputin hardware or Rasputin code needed.

## The idea

Every system that people sign in to answers two different questions.

- **Authentication** asks *who are you?* You answer with something only you should be able to
  give: a password, a passkey, or a code from a device you carry.
- **Authorization** asks *what may you do?* The answer is a decision about a person who is
  already known: this one may read the files, that one may also delete them.

The two are easy to blur, because a sign-in page seems to do both. It doesn't. Proving who you
are says nothing yet about what you may do.

An **identity provider** is a service that does the first job for other software. It holds the
accounts and checks who someone is: their password, their passkey, their second step. Then it
hands the app that asked a **signed statement**: a short message saying "this is account 42, and
they proved it just now", signed so the app can tell it came from the identity provider and was
not changed on the way. The apps that rely on it are said to **trust** it.

Splitting the work this way has three effects.

- **The app never sees the password.** You type it into the identity provider's page, not the
  app's. The app gets only the statement. An app that never holds passwords can't leak them.
- **One account works for many apps.** When several apps trust the same identity provider, a
  person has one account and one password for all of them. That is called **single sign-on**.
- **Each app still decides access for itself.** The statement says who you are. What you may do
  in a given app is that app's decision, made from its own rules.

The last point is where most surprises come from.

## A real example: Rasputin

[Rasputin](https://github.com/geekdojo/rasputin-os) is an open-source system for running a small
group of computers at home, called a cluster. It bundles an open-source identity provider,
Keycloak, on the cluster's control plane, the computer that runs the rest. Its sign-in page is at
`sso-<cluster-id>.local`, where `<cluster-id>` is the cluster's own identifier.

When you open Rasputin's web console, it sends you to that page. Keycloak checks who you are and
sends you back with its signed statement. The console then decides what you may do from your
roles. Rasputin's design puts the split in one line: *"Keycloak authenticates and issues claims;
the api authorizes."* A person who signs in with no role sees only their Profile: they are known,
and allowed nothing yet. The
[sign-in code](https://github.com/geekdojo/rasputin-control-plane/blob/v2026.12.0/api/internal/auth/signin.go)
is public.

## What happens when you are signed in but not allowed

### Known, and still refused

A new colleague, Sam, gets an account on the identity provider that a small office uses. Sam
types the password on the provider's sign-in page. It is right, so the provider sends the
office's wiki a signed statement: this is Sam, who proved it a moment ago. The wiki checks the
signature and accepts that the person in front of it is Sam.

Then the wiki looks up what Sam may do. Nobody has given Sam anything yet, so the answer is
nothing. Sam sees a page saying the account exists but has no access.

From Sam's side this looks like a broken sign-in: the password was right, so why is the door
shut? Nothing is broken. Authentication worked: the wiki knows exactly who Sam is. Authorization
said no, because nobody decided otherwise. Treating "signed in" as "allowed" would mean that
anyone able to make an account could use everything.

The fix is never at the sign-in page. A new password changes nothing, because the password was
never the problem. Someone with the right to grant access has to decide what Sam may do.

### One person, two apps, two answers

Now Sam is given access in the wiki, as an editor. The office also runs a file store that
trusts the same identity provider. Sam opens it and is signed in at once, with no password
typed: the provider remembers that Sam proved who they are a few minutes ago, and sends the file
store its own statement. That is single sign-on at work.

The file store reads the statement and knows it is Sam. Its own rules give Sam nothing, so Sam
can't open a single folder. The identity provider is the same, the account is the same, and the
proof is the same. The answers differ because each app makes its own decision.

The identity provider did its job twice and well: it proved who Sam is, to two apps, without
either of them seeing the password. Granting Sam access in one app gave nothing in the other,
which is the point. The provider doesn't know or care what a wiki editor may do in a file store.
Each app's rules live in that app.

### What this means when you run one

When you look after the accounts in a system built this way, keep the two questions apart.

- Someone who can't sign in at all has an authentication problem: a wrong password, a lost
  device, a locked account. That is fixed at the identity provider.
- Someone who signs in and sees nothing useful has an authorization problem. That is fixed
  where access is granted, in the app or in the console that manages it.

Asking which of the two questions failed tells you where to look before you change anything.

## Check yourself

1. Sam types the right password and lands on a page saying the account has no access. Did
   authentication fail, authorization, or both?
2. Why does an app that relies on an identity provider never need to store passwords?
3. Two apps trust the same identity provider. Sam can edit in one and sees nothing in the other.
   Is the identity provider at fault?

### Answers

1. Only authorization. The right password proved who Sam is, and the app then decided Sam may do
   nothing yet. Someone has to grant Sam access.
2. You type the password into the identity provider's page, and the app receives only a signed
   statement saying who you are. The password never reaches the app.
3. No. The identity provider proves who Sam is to both apps. What Sam may do is each app's own
   decision, and only one of them has granted anything.

## Where to go next

- **Signing in for the first time:** [Get in the first time](https://rasputin.geekdojo.com/docs/get-in-the-first-time/),
  in Rasputin's manual, walks through the first account.
- **Known but not allowed, on a cluster:** [Give someone access](https://rasputin.geekdojo.com/docs/give-someone-access/#troubleshooting)
  covers the person who signs in but sees only their Profile.
- **When the password itself is lost:** [Forgot your password](https://rasputin.geekdojo.com/docs/forgot-your-password/).
- **How the statement travels:** the lesson
  [How OpenID Connect tells an app who you are](https://rasputin.geekdojo.com/learn/openid-connect/beginner/).
- **How access is decided:** the lesson
  [Roles built from operations](https://rasputin.geekdojo.com/learn/roles/beginner/).
