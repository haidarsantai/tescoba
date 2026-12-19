"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { resetAccountDemoData } from "@/context/AgrilincContext";

export type AccountRole = "farmer" | "buyer" | "admin";
export type FarmerApproval = "pending" | "approved" | "rejected" | null;

export type Account = {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  approval: FarmerApproval;
};

type StoredAccount = Account & { passwordHash: string };
type AuthState = {
  accounts: StoredAccount[];
  currentUser: Account | null;
  retiredEmails: string[];
};
type RegisterInput = { name: string; email: string; password: string; role: "farmer" | "buyer" };
type UpdateProfileInput = {
  name: string;
  email: string;
  currentPassword?: string;
  newPassword?: string;
};
type AuthResult = { ok: true; account: Account } | { ok: false; error: string };

type AuthContextValue = {
  account: Account | null;
  accounts: Account[];
  ready: boolean;
  storageError: string;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  updateProfile: (input: UpdateProfileInput) => Promise<AuthResult>;
  logout: () => string | null;
  setFarmerApproval: (id: string, approval: Exclude<FarmerApproval, null>) => AuthResult;
};

const STORAGE_KEY = "agrilinc-demo-auth";
const CHANGE_EVENT = "agrilinc-demo-auth-change";
export const DEMO_SESSION_RESET_EVENT = "agrilinc-demo-session-reset";
const SERVER_SNAPSHOT = "__agrilinc_server_snapshot__";
const DEMO_ADMIN_EMAIL = "admin@agrilinc.demo";
const DEMO_ADMIN_PASSWORD = "AgrilincDemo2026!";
export const demoAccountCredentials = {
  buyer: { email: "buyer@agrilinc.demo", password: "BuyerDemo2026!" },
  farmer: { email: "farmer@agrilinc.demo", password: "FarmerDemo2026!" },
} as const;
const DEMO_ACCOUNTS: Array<Account & { password: string }> = [
  {
    id: "agrilinc-demo-buyer",
    name: "AGRILINC Demo Buyer",
    email: demoAccountCredentials.buyer.email,
    role: "buyer",
    approval: null,
    password: demoAccountCredentials.buyer.password,
  },
  {
    id: "agrilinc-demo-farmer",
    name: "AGRILINC Demo Farmer",
    email: demoAccountCredentials.farmer.email,
    role: "farmer",
    approval: "approved",
    password: demoAccountCredentials.farmer.password,
  },
];
const EMPTY_STATE: AuthState = { accounts: [], currentUser: null, retiredEmails: [] };

const AuthContext = createContext<AuthContextValue | null>(null);

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY) || "";
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function parseSnapshot(snapshot: string): { state: AuthState; error: string } {
  if (!snapshot || snapshot === SERVER_SNAPSHOT) return { state: EMPTY_STATE, error: "" };

  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (
      parsed &&
      typeof parsed === "object" &&
      "accounts" in parsed &&
      Array.isArray(parsed.accounts) &&
      "currentUser" in parsed
    ) {
      const savedState = parsed as Partial<AuthState>;
      return {
        state: {
          accounts: savedState.accounts as StoredAccount[],
          currentUser: savedState.currentUser as Account | null,
          retiredEmails: Array.isArray(savedState.retiredEmails)
            ? savedState.retiredEmails.filter((email): email is string => typeof email === "string")
            : [],
        },
        error: "",
      };
    }
    throw new Error("Stored account data has an invalid shape.");
  } catch (error) {
    console.error("Could not read local accounts:", error);
    return {
      state: EMPTY_STATE,
      error: "Saved account data could not be read. Clear this site's local storage and register again.",
    };
  }
}

function saveState(state: AuthState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

async function hashPassword(password: string) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure password hashing is unavailable in this browser. Use localhost or HTTPS.");
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function toPublicAccount(account: StoredAccount): Account {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    approval: account.approval,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const { state, error: storageError } = useMemo(() => parseSnapshot(snapshot), [snapshot]);
  const ready = snapshot !== SERVER_SNAPSHOT;
  const account = useMemo(() => {
    if (!state.currentUser || state.currentUser.role === "admin") return state.currentUser;
    const storedAccount = state.accounts.find((item) => item.id === state.currentUser?.id);
    return storedAccount ? toPublicAccount(storedAccount) : state.currentUser;
  }, [state]);

  const login = async (email: string, password: string): Promise<AuthResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    const savedAccount = state.accounts.find((item) => item.email === normalizedEmail);
    if (
      !savedAccount &&
      !state.retiredEmails.includes(normalizedEmail) &&
      normalizedEmail === DEMO_ADMIN_EMAIL &&
      password === DEMO_ADMIN_PASSWORD
    ) {
      const adminAccount: Account = {
        id: "agrilinc-demo-admin",
        name: "Agrilinc Administrator",
        email: DEMO_ADMIN_EMAIL,
        role: "admin",
        approval: null,
      };
      const storedAdmin: StoredAccount = {
        ...adminAccount,
        passwordHash: await hashPassword(password),
      };
      saveState({
        ...state,
        accounts: [...state.accounts, storedAdmin],
        currentUser: adminAccount,
      });
      return { ok: true, account: adminAccount };
    }

    const demoAccount = DEMO_ACCOUNTS.find(
      (item) => item.email === normalizedEmail && item.password === password,
    );
    if (!savedAccount && demoAccount) {
      const { password: demoPassword, ...account } = demoAccount;
      const storedAccount: StoredAccount = {
        ...account,
        passwordHash: await hashPassword(demoPassword),
      };
      saveState({
        ...state,
        accounts: [...state.accounts, storedAccount],
        currentUser: account,
      });
      return { ok: true, account };
    }

    if (!savedAccount || savedAccount.passwordHash !== await hashPassword(password)) {
      return { ok: false, error: "Email or password is incorrect." };
    }

    saveState({ ...state, currentUser: toPublicAccount(savedAccount) });
    return { ok: true, account: toPublicAccount(savedAccount) };
  };

  const register = async (input: RegisterInput): Promise<AuthResult> => {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    if (name.length < 2) return { ok: false, error: "Enter a name with at least 2 characters." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    if (input.password.length < 8) {
      return { ok: false, error: "Password must be at least 8 characters." };
    }
    if (state.retiredEmails.includes(email)) {
      return { ok: false, error: "This account was deleted after logout and this email cannot be reused." };
    }
    if (
      email === DEMO_ADMIN_EMAIL ||
      DEMO_ACCOUNTS.some((item) => item.email === email) ||
      state.accounts.some((item) => item.email === email)
    ) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const account: StoredAccount = {
      id: crypto.randomUUID(),
      name,
      email,
      role: input.role,
      approval: input.role === "farmer" ? "approved" : null,
      passwordHash: await hashPassword(input.password),
    };
    saveState({
      ...state,
      accounts: [...state.accounts, account],
      currentUser: toPublicAccount(account),
    });
    return { ok: true, account: toPublicAccount(account) };
  };

  const updateProfile = async (input: UpdateProfileInput): Promise<AuthResult> => {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    if (!state.currentUser) return { ok: false, error: "Log in to update your profile." };
    if (name.length < 2) return { ok: false, error: "Enter a name with at least 2 characters." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: "Enter a valid email address." };
    }

    let accounts = state.accounts;
    let storedAccount = accounts.find((item) => item.id === state.currentUser?.id);
    if (!storedAccount && state.currentUser.role === "admin") {
      storedAccount = {
        ...state.currentUser,
        passwordHash: await hashPassword(DEMO_ADMIN_PASSWORD),
      };
      accounts = [...accounts, storedAccount];
    }
    if (!storedAccount) return { ok: false, error: "Account data was not found. Log in again." };
    if (accounts.some((item) => item.id !== storedAccount?.id && item.email === email)) {
      return { ok: false, error: "An account with this email already exists." };
    }

    let passwordHash = storedAccount.passwordHash;
    if (input.newPassword) {
      if (input.newPassword.length < 8) {
        return { ok: false, error: "New password must be at least 8 characters." };
      }
      if (!input.currentPassword || passwordHash !== await hashPassword(input.currentPassword)) {
        return { ok: false, error: "Current password is incorrect." };
      }
      passwordHash = await hashPassword(input.newPassword);
    }

    const updatedAccount: StoredAccount = { ...storedAccount, name, email, passwordHash };
    const updatedPublicAccount = toPublicAccount(updatedAccount);
    saveState({
      ...state,
      accounts: accounts.map((item) => item.id === updatedAccount.id ? updatedAccount : item),
      currentUser: updatedPublicAccount,
    });
    return { ok: true, account: updatedPublicAccount };
  };

  const logout = (): string | null => {
    const currentUser = state.currentUser;
    if (!currentUser) return null;

    try {
      resetAccountDemoData(currentUser);
      saveState({
        ...state,
        accounts: state.accounts.filter((item) => item.id !== currentUser.id),
        currentUser: null,
        retiredEmails: state.retiredEmails.includes(currentUser.email)
          ? state.retiredEmails
          : [...state.retiredEmails, currentUser.email],
      });
      window.dispatchEvent(new Event(DEMO_SESSION_RESET_EVENT));
      return null;
    } catch (error) {
      console.error("Could not reset account data:", error);
      return "Could not reset account data. Please try again.";
    }
  };

  const setFarmerApproval = (
    id: string,
    approval: Exclude<FarmerApproval, null>,
  ): AuthResult => {
    if (state.currentUser?.role !== "admin") {
      return { ok: false, error: "Only an admin can review farmer accounts." };
    }
    const account = state.accounts.find((item) => item.id === id);
    if (!account || account.role !== "farmer") {
      return { ok: false, error: "Farmer account was not found." };
    }

    const accounts = state.accounts.map((item) =>
      item.id === id ? { ...item, approval } : item,
    );
    saveState({ ...state, accounts, currentUser: state.currentUser });
    return { ok: true, account: state.currentUser };
  };

  const value: AuthContextValue = {
    account,
    accounts: state.accounts.map(toPublicAccount),
    ready,
    storageError,
    login,
    register,
    updateProfile,
    logout,
    setFarmerApproval,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}

export const demoAdminCredentials = {
  email: DEMO_ADMIN_EMAIL,
  password: DEMO_ADMIN_PASSWORD,
};
