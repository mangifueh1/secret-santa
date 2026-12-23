# Firebase and Vercel setup

This project now uses Firebase Authentication and Cloud Firestore. The
Firebase project and web app are connected in the code, and the Firestore
security rules have been deployed to project `secret-santa-ed0c2`. The app is a
static site: it has no build step. The production site is
[secret-santa-tau-three.vercel.app](https://secret-santa-tau-three.vercel.app/).

## Firebase Authentication

Email/Password is enabled, the initial admin Auth account has been created, and
the production Vercel hostname has been added to Firebase Authentication's
authorized domains. These are one-time console steps because Firebase CLI
cannot enable the provider or create the first Auth account:

1. Open the Firebase project **secret-santa** (project ID
   `secret-santa-ed0c2`).
2. Go to **Authentication → Get started → Sign-in method** and enable
   **Email/Password**.
3. Go to **Authentication → Users → Add user** and create the administrator
   account using:
   - Email: `admin_account@secret-santa-ed0c2.firebaseapp.com`
   - Password: enter the admin's four-digit PIN followed by `-santa`.
4. Do not open public registration until this admin account exists. The app
   reserves the `ADMIN_ACCOUNT` matricule, and Firestore rules recognize the
   administrator by this Auth email.

The app's admin login is matricule `ADMIN_ACCOUNT` plus the PIN entered in the
login form. Firebase Auth receives the email above and the PIN with `-santa`
appended. Student logins use the same mapping:
`<matricule-lowercase>@secret-santa-ed0c2.firebaseapp.com`, with `-santa`
appended to the entered PIN.

**Security warning:** this is a simple classroom-demo mapping, not strong
authentication. A four-digit PIN has only 10,000 possibilities, and the
fixed suffix adds no security. There is no email verification or password
recovery. Do not reuse these PINs elsewhere or store sensitive information in
this app. Also, the first person to register a matricule can claim it; this
setup does not verify a student's identity against a class roster.

## Firebase project and data

- Firebase project ID: `secret-santa-ed0c2`
- Firebase web app: `secret-santa`
- Firestore database: already created in `nam5`
- Authentication provider required: Email/Password
- Firestore rules: `firestore.rules`

The Firebase web app config is in `database/firebase-database.js`. It is public
client configuration and does not contain a service-account key. The app does
not initialize Analytics because it is not needed for sign-in, registration,
approvals, or pairings.

Firestore stores student profiles in `students/{matricule-lowercase}` and the
registration setting in `settings/app`. PINs are handled by Firebase Auth and
are not stored in Firestore. The rules allow the admin account to manage
profiles and settings; students can access their own profile and, after
revealing, the assigned recipient's profile.

The rules are already deployed. When changing them later, deploy with:

```powershell
firebase.cmd deploy --only firestore:rules --project secret-santa-ed0c2
```

Do not replace the rules with test mode or public read/write access. The
student's own profile includes their target, so someone with browser developer
tools can inspect their own assignment before clicking **Reveal**. The reveal
button is a UI step, not a server-enforced secrecy feature.

## Vercel deployment

The Vercel CLI created the `secret-santa` project and deployed the static site
to production. The deployment was verified with an HTTP 200 response. Firebase
Auth now authorizes `secret-santa-tau-three.vercel.app`.

To redeploy later from the repository root:

```powershell
vercel.cmd deploy --prod --project secret-santa --yes
```

No build command or environment variables are needed. The Firebase web
configuration is already in the static JavaScript module. If a custom domain
is added in Vercel, add that hostname in Firebase **Authentication → Settings
→ Authorized domains** as well. The Vercel project is not connected to a Git
repository for automatic deployments; future code changes can be deployed with
the command above or connected through Vercel's Git integration.

The Firebase web config is visible to users by design; Firestore rules and
Authentication protect the data. Never put a Firebase service-account private
key, participant PIN, or real student information in frontend code or Git.

## Launch checks

- The admin Auth account exists before opening the site to public registration.
- Email/Password is enabled, and the deployed Vercel hostname is authorized.
- Firestore rules are deployed and not in test mode.
- A student can register, wait for approval, and sign in from another browser.
- The admin can approve students, close registration, generate pairings, and
  reopen registration without changing existing pairings.
- A student can reveal their recipient and see the recipient's preferences.
- No demo accounts or real credentials have been committed to the repository.
