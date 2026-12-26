import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { SEED_LISTINGS, SEED_USERS } from "@/lib/market/seed";
import type { Listing, ListingInput, User } from "@/lib/market/types";
import { normalizePhone } from "@/lib/market/format";

type MarketState = {
  listings: Listing[];
  users: User[];
  sessionId: string | null;
  savedIds: string[];
  hydrated: boolean;
  register: (input: { name: string; phone: string; city: string }) =>
    | { ok: true; user: User }
    | { ok: false; reason: "exists" };
  login: (phone: string) => { ok: true; user: User } | { ok: false };
  logout: () => void;
  toggleSaved: (id: string) => void;
  upsertListing: (input: ListingInput, sellerId: string, existingId?: string) => string;
  removeListing: (id: string, sellerId: string) => void;
  setSold: (id: string, sellerId: string, sold: boolean) => void;
};

const memory = new Map<string, string>();

const storage = createJSONStorage(() => ({
  getItem: (key: string) => {
    if (typeof window === "undefined") return memory.get(key) ?? null;
    return localStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    if (typeof window === "undefined") {
      memory.set(key, value);
      return;
    }
    try {
      localStorage.setItem(key, value);
    } catch {
      /* quota — the in-memory session still works for this visit */
    }
  },
  removeItem: (key: string) => {
    if (typeof window === "undefined") memory.delete(key);
    else localStorage.removeItem(key);
  },
}));

export const useMarket = create<MarketState>()(
  persist(
    (set, get) => ({
      listings: SEED_LISTINGS,
      users: SEED_USERS,
      sessionId: null,
      savedIds: [],
      hydrated: false,
      register: (input) => {
        const phone = normalizePhone(input.phone);
        const existing = get().users.find((user) => user.phone === phone);
        if (existing) return { ok: false, reason: "exists" };
        const user: User = {
          id: crypto.randomUUID(),
          name: input.name.trim(),
          phone,
          city: input.city,
          joinedAt: Date.now(),
        };
        set((state) => ({ users: [...state.users, user], sessionId: user.id }));
        return { ok: true, user };
      },
      login: (phone) => {
        const normalized = normalizePhone(phone);
        const user = get().users.find((item) => item.phone === normalized);
        if (!user) return { ok: false };
        set({ sessionId: user.id });
        return { ok: true, user };
      },
      logout: () => set({ sessionId: null }),
      toggleSaved: (id) =>
        set((state) => ({
          savedIds: state.savedIds.includes(id)
            ? state.savedIds.filter((item) => item !== id)
            : [...state.savedIds, id],
        })),
      upsertListing: (input, sellerId, existingId) => {
        const id = existingId || crypto.randomUUID();
        set((state) => {
          const prev = state.listings.find((item) => item.id === id);
          if (prev && prev.sellerId !== sellerId) return state;
          const next: Listing = {
            ...input,
            id,
            sellerId,
            createdAt: prev?.createdAt ?? Date.now(),
            sold: prev?.sold ?? false,
          };
          const listings = prev
            ? state.listings.map((item) => (item.id === id ? next : item))
            : [next, ...state.listings];
          return { listings };
        });
        return id;
      },
      removeListing: (id, sellerId) =>
        set((state) => ({
          listings: state.listings.filter(
            (item) => !(item.id === id && item.sellerId === sellerId),
          ),
          savedIds: state.savedIds.filter((item) => item !== id),
        })),
      setSold: (id, sellerId, sold) =>
        set((state) => ({
          listings: state.listings.map((item) =>
            item.id === id && item.sellerId === sellerId ? { ...item, sold } : item,
          ),
        })),
    }),
    {
      name: "dastan-market-v1",
      storage,
      skipHydration: true,
      partialize: (state) => ({
        listings: state.listings,
        users: state.users,
        sessionId: state.sessionId,
        savedIds: state.savedIds,
      }),
      onRehydrateStorage: () => () => {
        useMarket.setState({ hydrated: true });
      },
    },
  ),
);

export function useSessionUser() {
  return useMarket((state) => state.users.find((user) => user.id === state.sessionId) ?? null);
}
