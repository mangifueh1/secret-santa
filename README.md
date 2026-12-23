# Secret Santa

A browser-based Secret Santa app for a class gift exchange. Students register
with a matricule and four-digit PIN, wait for admin approval, and reveal their
assigned recipient and that recipient's gift preferences. The admin approves
students, controls registration, and generates randomized Secret Santa assignments.

**Live site:** [secret-santa-tau-three.vercel.app](https://secret-santa-tau-three.vercel.app/)

## Project structure

```text
admin/       Admin approvals and pairing page
dashboard/   Student dashboard
login/       Login page
shared/      Shared styles and assets
database/    Firebase Auth and Firestore data operations
signup/      Student registration page
firestore.rules  Firestore access rules
index.html   Redirects visitors to login
```

The page scripts use Firebase Authentication and Cloud Firestore through the
Firebase JavaScript SDK. The Firebase web configuration is in
`database/firebase-database.js`; Firebase web configuration is public client
configuration, not a server credential. Firestore rules are in
`firestore.rules`.

## Run locally

The project is static and has no build step. Serve the repository over HTTP
(for example, with VS Code Live Server) and open `index.html`; opening the
files directly with `file://` will not work with JavaScript modules.

Firebase Authentication's Email/Password provider must be enabled in the
Firebase Console. See [FIREBASE_VERCEL_SETUP.md](./FIREBASE_VERCEL_SETUP.md)
for the one-time setup and deployment steps.

## Sign-in mapping

The UI asks for a matricule and a four-digit PIN. The app maps a student
matricule to a Firebase Auth email in the project's `firebaseapp.com` domain
and appends `-santa` to the entered PIN for the Firebase Auth password. The PIN
itself is not stored in Firestore.

The admin signs in with matricule `ADMIN_ACCOUNT`. The corresponding Firebase
Auth account must be created before public signup is opened; its email is
`admin_account@secret-santa-ed0c2.firebaseapp.com`, and its Firebase Auth
password must be the admin PIN followed by `-santa`.

This mapping is a simple classroom-demo workaround, **not strong
authentication**. A four-digit PIN has only 10,000 possibilities, and there is
no email verification or password recovery. Do not reuse these PINs on other
accounts or use this setup for sensitive data.

## Typical workflow

1. A student creates an account while registration is open.
2. The admin approves pending students and closes registration when signups
   should stop.
3. The admin generates randomized assignments for at least three approved
   students without an existing assignment. No one is assigned themselves,
   and assignments are not reciprocal.
4. A student logs in, waits for pairings if needed, and reveals their assigned
   recipient and that student's preferences.
5. The admin can reopen registration for another group without changing
   existing pairings.

Student profiles live in the Firestore `students` collection, and the
registration setting lives in `settings/app`. Profiles include the Firebase
Auth UID, name, matricule, approval/admin flags, target, reveal state, gender,
and gift preferences. The four-digit PIN is not a profile field.

## Security limitations

Firestore rules prevent unauthenticated access, restrict student reads to
their own profile and a revealed recipient, and reserve admin operations for
the admin Auth account. However, the simple matricule flow does not verify that
a student owns a matricule before the first registration, and a student can
inspect their own profile to discover their target before clicking the reveal
button. The reveal button is therefore a UI step, not a strong secrecy
boundary. Use this only as a beginner classroom demo.
