# MVP changes

## Firebase data layer

- Replaced the browser-only fake database with Firebase Authentication and
  Cloud Firestore.
- Added `firestore.rules` to limit student access and reserve profile changes,
  approvals, registration controls, and pairings for the administrator account.
- Student PINs are not stored in Firestore. The UI maps matricules to Firebase
  Auth email aliases and appends `-santa` to the PIN for the Auth password.
- Firestore profiles contain the Firebase UID, name, matricule, approval/admin
  flags, target, reveal state, gender, and gift preferences. The registration
  setting is stored separately in `settings/app`.
- Admin pairing generation requires closed registration and at least three
  unpaired approved students. Assignments are randomized, each student gets
  one unique recipient, no one is assigned themselves, and assignments are not
  reciprocal.
- New approvals do not clear existing assignments. Later pairing rounds only
  include approved students without an existing pairing.

## Page behavior

- Login, signup, admin, and student dashboard scripts now use asynchronous
  Firebase operations.
- The admin page approves users, controls registration, and generates
  pairings; the dashboard refreshes the signed-in student's profile from
  Firestore.
- Pending students remain on the login page while the app checks for approval.
- The student dashboard reveals the assigned recipient's name and preferences.

## Demo limitations and setup

- The four-digit PIN has only 10,000 possible values; the fixed `-santa`
  suffix does not make it secure.
- Matricules are not checked against an official class roster. The first
  person to register a matricule can claim it.
- A student can inspect their own Firestore profile to see their target before
  pressing the reveal button.
- Email/Password sign-in and the initial admin Auth account must be configured
  in Firebase Console before public registration is opened.
- See `FIREBASE_VERCEL_SETUP.md` for setup and hosting details.
