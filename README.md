# LeakWatch — Public Water Leakage Reporter

A CSP (Community Service Project) that lets citizens report public water
leaks with a photo and location, and lets municipal authorities track and
resolve them. Built with **React + Vite** on the frontend and **Firebase**
(Auth, Firestore, Storage) as the backend — no server to manage.

## Features

- **Report a leak** — location (typed or auto-filled via GPS), description,
  severity, and a photo.
- **Photo upload** — stored in Firebase Storage, linked to the report.
- **Track repair status** — citizens see their own reports move through
  Pending → In Progress → Resolved in real time.
- **Contact authorities** — direct phone/email links plus an in-app message
  form that lands in the admin inbox.
- **Authority dashboard** — a separate login for municipal staff to view every
  report, filter by status, update status, and read citizen messages.

## Tech stack

| Layer    | Choice                                              |
|----------|------------------------------------------------------|
| Frontend | React 18 + Vite + React Router + Tailwind CSS         |
| Auth     | Firebase Authentication (Email/Password)              |
| Database | Cloud Firestore                                       |
| Storage  | Firebase Storage (leak photos)                         |
| Notifications | react-hot-toast                                  |

## Project structure

```
leakwatch/
├── src/
│   ├── firebase/config.js       # Firebase initialization
│   ├── context/AuthContext.jsx  # login/signup/logout + role lookup
│   ├── components/              # Navbar, Footer, ReportCard, StatusBadge...
│   ├── pages/                   # Home, Login, Signup, ReportLeakage, etc.
│   ├── utils/formatDate.js
│   ├── App.jsx                  # routes
│   └── main.jsx                 # entry point
├── firestore.rules              # Firestore security rules
├── storage.rules                # Storage security rules
├── .env.example                 # Firebase config template
└── package.json
```

## 1. Install dependencies

```bash
npm install
```

## 2. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project** → give it a name (e.g. `leakwatch`) → finish the wizard.
2. In the left sidebar, click **Build → Authentication → Get started**. Under **Sign-in method**, enable **Email/Password**.
3. Click **Build → Firestore Database → Create database**. Choose any region close to you, start in **production mode** (we'll paste our own rules next).
4. Click **Build → Storage → Get started**. Accept the defaults.
5. Click the **⚙ gear icon → Project settings**, scroll to "Your apps", click the **Web** icon (`</>`), give the app a nickname, and register it. Firebase will show you a `firebaseConfig` object — keep this tab open.

## 3. Add your Firebase keys

```bash
cp .env.example .env
```

Open `.env` and paste in the matching values from the `firebaseConfig` object you just saw:

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=leakwatch-xxxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=leakwatch-xxxx
VITE_FIREBASE_STORAGE_BUCKET=leakwatch-xxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef
```

## 4. Apply the security rules

- Firestore: **Build → Firestore Database → Rules** tab → delete the default content → paste in everything from `firestore.rules` → **Publish**.
- Storage: **Build → Storage → Rules** tab → paste in everything from `storage.rules` → **Publish**.

These rules make reports publicly viewable (so the homepage feed works for
everyone) but only let a citizen create their own report, and only let an
admin update a status or delete anything.

## 5. Run the app

```bash
npm run dev
```

Open the printed `localhost` URL. Sign up as a normal citizen — every new
signup is a citizen by default.

## 6. Create your first authority (admin) account

There's no public "become an admin" button on purpose. To create one:

1. Sign up normally through the app (e.g. with `admin@leakwatch.test`).
2. In the Firebase console, go to **Firestore Database → Data**, open the
   `users` collection, find the document with that account's UID.
3. Edit the `role` field from `citizen` to `admin`, and save.
4. Go to `/admin-login` in the app (there's also a small "Authority login"
   link in the footer) and log in with that same account. You'll land on the
   dashboard where you can update or delete any report and read messages.

## 7. Build for production

```bash
npm run build
```

This outputs static files to `dist/`. Deploy that folder to **Vercel**
(drag-and-drop the `dist` folder or connect the repo and set the build
command to `npm run build`, output directory `dist`), or to **Firebase
Hosting** via `firebase deploy` if you'd rather keep everything inside one
Firebase project. Either way, remember to add the same environment variables
from your `.env` file in your deployment platform's settings.

## Data model (Firestore)

**`users/{uid}`**
```
{ name, email, role: "citizen" | "admin", createdAt }
```

**`reports/{id}`**
```
{
  location, description, severity: "Low"|"Medium"|"High",
  photoURL, status: "Pending"|"In Progress"|"Resolved",
  userId, userName, userEmail,
  createdAt, updatedAt
}
```

**`messages/{id}`**
```
{ name, email, message, createdAt }
```

## Ideas for extending this (good for a viva / demo Q&A)

- Add a map view of all open reports using the location field.
- Email the reporter automatically when their report's status changes
  (would need a Cloud Function, since this project is backend-free by design).
- Let admins assign a report to a specific repair crew.
- Use the photo + a small ML model to auto-suggest a severity level.
