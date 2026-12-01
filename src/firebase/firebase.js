// firebaseConfig.js
import { deleteApp, initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  signInWithCredential,
  signInWithPopup,
  signOut,
  setPersistence,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app =
  getApps().find((item) => item.name === "[DEFAULT]") ||
  initializeApp(firebaseConfig);
// const auth = getAuth(app);

export const ACCOUNT_STORAGE_KEY = "studesk.accounts";
export const ACTIVE_ACCOUNT_KEY = "studesk.activeAccount";

export function getAuthForAppName(name) {
  const accountApp =
    getApps().find((item) => item.name === name) ||
    initializeApp(firebaseConfig, name);

  return getAuth(accountApp);
}

export function getAuthForEmail(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const encoded = encodeURIComponent(normalizedEmail);

  return getAuthForAppName(`studesk-${encoded}`);
}

export async function prepareAccountAuth(email) {
  const accountAuth = getAuthForEmail(email);

  await setPersistence(accountAuth, indexedDBLocalPersistence);

  return accountAuth;
}

export async function signInWithGoogleAccount() {
  const popupApp = initializeApp(
    firebaseConfig,
    `studesk-google-popup-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );
  const popupAuth = getAuth(popupApp);

  try {
    const result = await signInWithPopup(popupAuth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);

    if (!result.user.email || !credential) {
      throw new Error(
        "Google sign-in did not provide an email and credential.",
      );
    }

    const accountAuth = await prepareAccountAuth(result.user.email);
    const accountCredential = await signInWithCredential(
      accountAuth,
      credential,
    );

    return { user: accountCredential.user, accountAuth };
  } finally {
    try {
      await signOut(popupAuth);
    } finally {
      await deleteApp(popupApp);
    }
  }
}

function getInitialAuth() {
  if (typeof window === "undefined") {
    return getAuth(app);
  }

  const activeAccount = localStorage.getItem(ACTIVE_ACCOUNT_KEY);

  if (!activeAccount) {
    return getAuth(app);
  }

  return getAuthForAppName(activeAccount);
}

const auth = getInitialAuth();
const db = getFirestore(auth.app);
const provider = new GoogleAuthProvider();

export { db, provider, auth };
