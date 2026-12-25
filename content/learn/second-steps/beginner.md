---
lesson: second-steps.beginner
---

## What you need

Nothing beyond reading. This lesson has no hands-on section: nothing to install or run, and no
phone, security key, account, Rasputin hardware or Rasputin code needed.

## The idea

A password is **something you know**. Anyone else who learns it can use it: it can be guessed,
reused from a site that leaked it, or typed into a fake page that looks like the real one.

A **second factor** is a second proof of who you are, of a different kind: usually
**something you have**, a device. It is often called a **second step**, because the sign-in
page asks for it after your password, which it doesn't replace. Someone who has only your
password is stopped: they don't have your device.

There are three common kinds.

- A **passkey** is a sign-in key that your device keeps and uses for you, bound to one site's
  name. The lesson
  [Why a passkey belongs to one name](https://rasputin.geekdojo.com/learn/passkeys/beginner/)
  explains it. That lesson calls the part of your device that holds the key and asks for your
  fingerprint or PIN its **authenticator**.
- A **security key** is a small device you plug in or tap. Used as a second step, it is asked
  for after your password. The same device can also hold a passkey, which signs you in without a
  password: same object, two uses, one after the password and one in its place.
- An **authenticator app** is a phone app that shows a six-digit code that changes every 30
  seconds or so, typed after your password. Despite the name, it is not the passkeys lesson's
  authenticator: it holds only a secret shared with the site, from which both work out the code.

The kinds differ in one important way. A passkey or a security key answers only the site it was
made for, so a fake page at another name gets nothing from it. An authenticator app's code is
just digits: you can read it and type it into a fake page as easily as into the real one.

**Recovery codes** are a sheet of one-time codes made in advance, a spare for the day the device
is lost. Whoever holds the sheet holds that spare, so keep it apart from the device: on paper or
in a password manager, never in a file left on the computer.

## A real example: Rasputin

[Rasputin](https://github.com/geekdojo/rasputin-os), an open-source system for running a small
group of computers at home, makes a second step optional for everyone. It accepts a passkey, a
security key or an authenticator app, and recovery codes never count as one. Once your account
holds a second step, signing in with your password asks for it wherever it works. The codes sheet
warns "These codes won't be shown again.", and each code works once: it stands in for your second
step, or lets you choose a new password. `REQUIRE A SECOND STEP` in your Profile, off by default,
turns on only while the account holds a second step and recovery codes. While it is on, Rasputin
keeps your last second step and your codes, and resetting a forgotten password needs your second
step too. An administrator can remove a person's second steps when their device is lost. The
[code](https://github.com/geekdojo/rasputin-control-plane/blob/v2026.12.0/api/internal/accounts/requiremfa.go)
is public.

## What happens when the device is gone

### A guessed password meets a second step

Start with what a second step is for. Alex reused a password from a shopping site that leaked
it. Someone tries it on Alex's account, and it is right. The sign-in page then asks for the
second step. The person has no phone of Alex's and no key of Alex's, so the sign-in stops there.
Alex's password was enough to get halfway, and halfway is nowhere.

The same person sends Alex a link to a page that looks exactly like the real sign-in page.

- If Alex's second step is an authenticator app, Alex may read the current code off the phone and
  type it into the fake page, which passes it on at once. The code works, because it is just
  digits.
- If Alex's second step is a security key, the browser tells it the page's real name, which is
  not the site the key was set up for. The key gives the fake page nothing.

Both are second steps. Only one of them refuses a fake page by itself.

### The only device is lost

Now the bad day. Alex's phone, the only thing holding Alex's second step, falls in a lake. Alex
knows the password, types it, and the sign-in page asks for the second step. Alex can't give it.

If Alex kept recovery codes, Alex types one where the page asks for the second step, and is in.
That code is now spent. Alex should then add a new second step on another device, and make a new
sheet of codes, which replaces the old one.

If Alex kept no codes, Alex is locked out. The password is right, and it isn't enough. Someone
else has to let Alex in: an administrator removes Alex's second steps, and Alex then signs in
with the password and sets up a new one. A sole administrator has one last way back. That is
why the codes exist.

### The sheet runs down

Each recovery code works once. Use one on Monday when the phone is flat, another on Thursday
after a reset, and the sheet has two fewer codes. Count what is left after each use, and make a
new sheet before it runs out. Making a new sheet
retires the old one, so throw the old one away.

### A code is not a second step

A recovery code can stand in for a second step, but it is not one. A system that lets you
require a second step won't count recovery codes as one, because a sheet of codes is the spare,
not the device. The first thing to do after using a code to get in is to set up a real second
step again.

## Check yourself

1. Someone has your password but not your phone. Your second step is an authenticator app on
   that phone. Can they sign in on the real site?
2. Why does a security key protect against a fake sign-in page when an authenticator app's code
   may not?
3. You lose your only second step and have no recovery codes. What is left?

### Answers

1. No. The sign-in page asks for the second step after the password, and the current code is on
   your phone, which they don't have.
2. The security key answers only the site it was set up for, and the browser gives it the
   page's real name, not how the page looks. A code from an app is just digits that you can type anywhere, the fake page included.
3. Someone else letting you in: an administrator can remove your second steps, so you can sign
   in with your password and set up a new one.

## Where to go next

- **Making codes and turning the setting on:** [Get in the first time](https://rasputin.geekdojo.com/docs/get-in-the-first-time/),
  in Rasputin's manual.
- **Using a recovery code:** [Forgot your password](https://rasputin.geekdojo.com/docs/forgot-your-password/).
- **When someone's device is lost:** [Give someone access](https://rasputin.geekdojo.com/docs/give-someone-access/#changing-someones-access-later)
  describes removing their second steps.
- **Sole administrator locked out:** [Use a repair code](https://rasputin.geekdojo.com/docs/use-a-repair-code/).
- **What a passkey is:** [Why a passkey belongs to one name](https://rasputin.geekdojo.com/learn/passkeys/beginner/).
- **What access is, once you are in:** [Roles built from operations](https://rasputin.geekdojo.com/learn/roles/beginner/).
