"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_FREE_SUBSCRIPTION,
  getActiveAuthAdapter,
  type PurchaseHistoryItem,
  type SubscriptionRecord,
  type UserProfile,
} from "@/lib/auth-adapter";
import { clearAllUserLocalData } from "@/lib/db";
import type {
  BillingCycle,
  PaymentMethodId,
  ProFeatureKey,
  PlanTier,
} from "@/lib/entitlements";
import { onNativeAppUrlOpen } from "@/lib/native-bridge";
import {
  getAuthBackendMode,
  getSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase";
import { useLocationStore } from "@/stores/locationStore";
import { useSettingsStore } from "@/stores/settingsStore";

export type AuthModalTab = "login" | "register" | "upgrade";

export function isProActive(sub: SubscriptionRecord | null | undefined): boolean {
  if (!sub || sub.tier !== "pro") return false;
  if (sub.expiresAt === null) return true;
  return sub.expiresAt > Date.now();
}

interface AuthState {
  backendMode: "supabase" | "local";
  user: UserProfile | null;
  subscription: SubscriptionRecord;
  history: PurchaseHistoryItem[];
  lastSyncedAt: number | null;
  modalOpen: boolean;
  modalTab: AuthModalTab;
  lockedFeature: ProFeatureKey | null;
  pendingReturnToUpgrade: boolean;
  recoveryMode: boolean;

  initSession: () => () => void;
  openAuthModal: (tab?: "login" | "register") => void;
  openPaywall: (feature?: ProFeatureKey) => void;
  closeModal: () => void;
  setModalTab: (tab: AuthModalTab) => void;
  setPendingReturnToUpgrade: (pending: boolean) => void;
  setRecoveryMode: (recovery: boolean) => void;

  register: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<{ requiresEmailConfirmation: boolean }>;
  login: (input: { email: string; password: string }) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<{ authDeleted: boolean }>;
  loginDemo: (tier?: PlanTier) => Promise<void>;
  logout: () => void;
  updateName: (name: string) => Promise<void>;

  activateSubscription: (
    cycle: Exclude<BillingCycle, "trial">,
    method: Exclude<PaymentMethodId, "voucher" | "trial">
  ) => Promise<PurchaseHistoryItem>;
  startFreeTrial: () => Promise<PurchaseHistoryItem>;
  redeemVoucher: (code: string) => Promise<PurchaseHistoryItem>;
  downgradeToFree: () => Promise<void>;

  syncNow: () => Promise<{
    syncedAt: number;
    bookmarks: number;
    iqroLessons: number;
    ibadahDays: number;
  }>;
  restoreFromCloud: (options?: { mode?: "merge" | "replace" }) => Promise<{
    syncedAt: number;
    bookmarksRestored: number;
  }>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      backendMode: getAuthBackendMode(),
      user: null,
      subscription: { ...DEFAULT_FREE_SUBSCRIPTION },
      history: [],
      lastSyncedAt: null,
      modalOpen: false,
      modalTab: "login",
      lockedFeature: null,
      pendingReturnToUpgrade: false,
      recoveryMode: false,

      initSession: () => {
        const mode = getAuthBackendMode();
        set({ backendMode: mode });

        if (!isSupabaseConfigured()) {
          return () => {};
        }

        const client = getSupabaseClient();
        if (!client) return () => {};

        let active = true;
        const hydrate = async () => {
          try {
            const session = await getActiveAuthAdapter().getCurrentSession?.();
            if (!active) return;
            if (session) {
              set({
                user: session.user,
                subscription: session.subscription,
                history: session.history,
                lastSyncedAt: session.lastSyncedAt,
              });
            } else {
              set({
                user: null,
                subscription: { ...DEFAULT_FREE_SUBSCRIPTION },
                history: [],
                lastSyncedAt: null,
              });
            }
          } catch {
            // Keep existing offline state on transient network error
          }
        };

        void hydrate();

        const {
          data: { subscription },
        } = client.auth.onAuthStateChange((event) => {
          if (!active) return;
          if (event === "PASSWORD_RECOVERY") {
            set({ recoveryMode: true, modalOpen: false });
            void hydrate();
            return;
          }
          if (event === "SIGNED_OUT") {
            set({
              user: null,
              subscription: { ...DEFAULT_FREE_SUBSCRIPTION },
              history: [],
              lastSyncedAt: null,
              recoveryMode: false,
            });
          } else if (
            event === "SIGNED_IN" ||
            event === "TOKEN_REFRESHED" ||
            event === "USER_UPDATED"
          ) {
            void hydrate();
          }
        });

        let unlistenDeepLink: (() => void) | null = null;
        void onNativeAppUrlOpen((incomingUrl) => {
          if (!active || !incomingUrl.startsWith("id.my.audira.qsh://auth-callback")) {
            return;
          }
          void (async () => {
            try {
              const parsed = new URL(incomingUrl);
              const code = parsed.searchParams.get("code");
              if (code) {
                await client.auth.exchangeCodeForSession(code);
              } else if (parsed.hash) {
                const hashParams = new URLSearchParams(parsed.hash.slice(1));
                const accessToken = hashParams.get("access_token");
                const refreshToken = hashParams.get("refresh_token");
                if (accessToken && refreshToken) {
                  await client.auth.setSession({
                    access_token: accessToken,
                    refresh_token: refreshToken,
                  });
                }
              }
              await hydrate();
            } catch {
              // Ignore malformed callback deep link
            }
          })();
        }).then((fn) => {
          if (active) unlistenDeepLink = fn;
          else fn();
        });

        return () => {
          active = false;
          subscription.unsubscribe();
          unlistenDeepLink?.();
        };
      },

      openAuthModal: (tab = "login") =>
        set({
          modalOpen: true,
          modalTab: tab,
          lockedFeature: null,
          pendingReturnToUpgrade: false,
        }),

      openPaywall: (feature) =>
        set({
          modalOpen: true,
          modalTab: "upgrade",
          lockedFeature: feature ?? null,
        }),

      closeModal: () =>
        set({
          modalOpen: false,
          lockedFeature: null,
          pendingReturnToUpgrade: false,
        }),

      setModalTab: (modalTab) => set({ modalTab }),
      setPendingReturnToUpgrade: (pendingReturnToUpgrade) =>
        set({ pendingReturnToUpgrade }),
      setRecoveryMode: (recoveryMode) => set({ recoveryMode }),

      register: async (input) => {
        const res = await getActiveAuthAdapter().register(input);
        if (res.requiresEmailConfirmation) {
          return { requiresEmailConfirmation: true };
        }
        const returnUpgrade = get().pendingReturnToUpgrade;
        set({
          user: res.user,
          subscription: res.subscription,
          history: res.history,
          lastSyncedAt: res.lastSyncedAt,
          modalTab: returnUpgrade ? "upgrade" : get().modalTab,
          modalOpen: returnUpgrade ? true : false,
          pendingReturnToUpgrade: false,
        });
        return { requiresEmailConfirmation: false };
      },

      login: async (input) => {
        const res = await getActiveAuthAdapter().login(input);
        const returnUpgrade = get().pendingReturnToUpgrade;
        set({
          user: res.user,
          subscription: res.subscription,
          history: res.history,
          lastSyncedAt: res.lastSyncedAt,
          modalTab: returnUpgrade ? "upgrade" : get().modalTab,
          modalOpen: returnUpgrade ? true : false,
          pendingReturnToUpgrade: false,
        });
      },

      loginWithGoogle: async () => {
        const adapter = getActiveAuthAdapter();
        if (!adapter.signInWithGoogle) {
          throw new Error(
            "Login Google OAuth aktif setelah Supabase dikonfigurasi di .env.local."
          );
        }
        await adapter.signInWithGoogle();
      },

      requestPasswordReset: async (email) => {
        const adapter = getActiveAuthAdapter();
        if (!adapter.resetPassword) {
          throw new Error(
            "Reset kata sandi email tersedia saat terhubung ke Supabase."
          );
        }
        await adapter.resetPassword(email);
      },

      updatePassword: async (newPassword) => {
        const adapter = getActiveAuthAdapter();
        if (!adapter.updatePassword) {
          throw new Error(
            "Pembaruan kata sandi tersedia saat terhubung ke Supabase."
          );
        }
        await adapter.updatePassword(newPassword);
        set({ recoveryMode: false });
      },

      deleteAccount: async () => {
        const user = get().user;
        if (!user) {
          throw new Error("Silakan masuk terlebih dahulu.");
        }
        const adapter = getActiveAuthAdapter();
        const res = adapter.deleteAccount
          ? await adapter.deleteAccount(user.id)
          : { authDeleted: false };
        await clearAllUserLocalData();
        set({
          user: null,
          subscription: { ...DEFAULT_FREE_SUBSCRIPTION },
          history: [],
          lastSyncedAt: null,
          pendingReturnToUpgrade: false,
          recoveryMode: false,
          modalOpen: false,
        });
        return res;
      },

      loginDemo: async (tier = "free") => {
        const res = await getActiveAuthAdapter().loginDemo(tier);
        const returnUpgrade = get().pendingReturnToUpgrade;
        set({
          user: res.user,
          subscription: res.subscription,
          history: res.history,
          lastSyncedAt: res.lastSyncedAt,
          modalTab: returnUpgrade ? "upgrade" : get().modalTab,
          modalOpen: returnUpgrade ? true : false,
          pendingReturnToUpgrade: false,
        });
      },

      logout: () => {
        void getActiveAuthAdapter().signOut?.();
        set({
          user: null,
          subscription: { ...DEFAULT_FREE_SUBSCRIPTION },
          history: [],
          lastSyncedAt: null,
          pendingReturnToUpgrade: false,
        });
      },

      updateName: async (name) => {
        const user = get().user;
        if (!user) throw new Error("Silakan masuk terlebih dahulu.");
        const updated = await getActiveAuthAdapter().updateProfile(user.id, {
          name,
        });
        set({ user: updated });
      },

      activateSubscription: async (cycle, method) => {
        const user = get().user;
        if (!user) {
          throw new Error(
            "Silakan masuk atau daftar akun agar status QSH Pro tersimpan."
          );
        }
        const res = await getActiveAuthAdapter().activatePlan(user.id, {
          cycle,
          method,
        });
        set((state) => ({
          subscription: res.subscription,
          history: [res.entry, ...state.history].slice(0, 25),
        }));
        return res.entry;
      },

      startFreeTrial: async () => {
        const user = get().user;
        if (!user) {
          throw new Error(
            "Silakan masuk atau daftar akun untuk memulai uji coba 7 hari."
          );
        }
        const res = await getActiveAuthAdapter().startFreeTrial(user.id);
        set((state) => ({
          subscription: res.subscription,
          history: [res.entry, ...state.history].slice(0, 25),
        }));
        return res.entry;
      },

      redeemVoucher: async (code) => {
        const user = get().user;
        if (!user) {
          throw new Error(
            "Silakan masuk atau daftar akun untuk menukarkan kode voucher."
          );
        }
        const res = await getActiveAuthAdapter().redeemVoucher(user.id, code);
        set((state) => ({
          subscription: res.subscription,
          history: [res.entry, ...state.history].slice(0, 25),
        }));
        return res.entry;
      },

      downgradeToFree: async () => {
        const user = get().user;
        if (!user) {
          set({ subscription: { ...DEFAULT_FREE_SUBSCRIPTION } });
          return;
        }
        const nextSub = await getActiveAuthAdapter().downgradeToFree(user.id);
        set({ subscription: nextSub });
      },

      syncNow: async () => {
        const { user, subscription } = get();
        if (!user) {
          throw new Error("Masuk akun terlebih dahulu untuk melakukan Cloud Sync.");
        }
        if (!isProActive(subscription)) {
          throw new Error("Cloud Sync tersedia pada paket QSH Pro.");
        }
        const snap = await getActiveAuthAdapter().pushCloudSync(user.id);
        set({ lastSyncedAt: snap.syncedAt });
        return {
          syncedAt: snap.syncedAt,
          ...snap.summary,
        };
      },

      restoreFromCloud: async (options) => {
        const { user, subscription } = get();
        if (!user) {
          throw new Error("Masuk akun terlebih dahulu untuk memulihkan data.");
        }
        if (!isProActive(subscription)) {
          throw new Error("Pemulihan Cloud Sync tersedia pada paket QSH Pro.");
        }
        const res = await getActiveAuthAdapter().pullCloudSync(user.id, options);
        await Promise.all([
          useSettingsStore.persist.rehydrate(),
          useLocationStore.persist.rehydrate(),
        ]);
        set({ lastSyncedAt: res.syncedAt });
        return res;
      },
    }),
    {
      name: "audira-qsh-auth",
      partialize: (state) => ({
        user: state.user,
        subscription: state.subscription,
        history: state.history,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);
