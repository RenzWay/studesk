import { signOut, type User } from "firebase/auth";
import {
  ACCOUNT_STORAGE_KEY,
  ACTIVE_ACCOUNT_KEY,
  auth,
  getAuthForAppName,
} from "./firebase";

export interface SavedAccount {
  email: string;
  displayName: string;
  photoURL: string;
  appName: string;
}

export function getSavedAccounts(): SavedAccount[] {
  if (typeof window === "undefined") return [];

  try {
    const accounts: unknown = JSON.parse(
      localStorage.getItem(ACCOUNT_STORAGE_KEY) || "[]",
    );

    return Array.isArray(accounts) ? (accounts as SavedAccount[]) : [];
  } catch {
    return [];
  }
}

export function saveAccount(
  user: User,
  appName: string = auth.app.name,
): SavedAccount[] {
  if (!user.email) {
    throw new Error("User email is required.");
  }

  const account: SavedAccount = {
    email: user.email,
    displayName: user.displayName || user.email,
    photoURL: user.photoURL || "",
    appName,
  };

  const accounts = getSavedAccounts();

  const updatedAccounts = [
    ...accounts.filter((item) => item.appName !== account.appName),
    account,
  ];

  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(updatedAccounts));

  localStorage.setItem(ACTIVE_ACCOUNT_KEY, appName);

  return updatedAccounts;
}

export function switchAccount(account: SavedAccount): void {
  if (typeof window === "undefined") return;

  localStorage.setItem(ACTIVE_ACCOUNT_KEY, account.appName);

  window.location.reload();
}

export async function removeAccount(
  account: SavedAccount,
): Promise<SavedAccount[]> {
  const accountAuth = getAuthForAppName(account.appName);

  await signOut(accountAuth);

  const updatedAccounts = getSavedAccounts().filter(
    (item) => item.appName !== account.appName,
  );

  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(updatedAccounts));

  const activeAccount = localStorage.getItem(ACTIVE_ACCOUNT_KEY);

  if (activeAccount === account.appName) {
    if (updatedAccounts.length > 0) {
      localStorage.setItem(ACTIVE_ACCOUNT_KEY, updatedAccounts[0].appName);
    } else {
      localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
    }

    window.location.reload();
  }

  return updatedAccounts;
}
