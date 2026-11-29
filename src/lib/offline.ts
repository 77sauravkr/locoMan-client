import type { Trip, TripSummary, User } from "../types";

// A read-only copy of viewed trips, so they open without internet. Cleared on logout.
const PREFIX = "lm:";

const read = <T>(key: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? "null") as T | null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: offline copy is optional */
  }
};

export const offline = {
  user: () => read<User>("user"),
  saveUser: (user: User) => write("user", { username: user.username }),
  trips: () => read<TripSummary[]>("trips") || [],
  saveTrips: (trips: TripSummary[]) => write("trips", trips),
  trip: (id: string) => read<Trip>(`trip:${id}`),
  // The invite link grants access, so it is not kept on the device.
  // Share links grant access, so they are not kept on the device.
  saveTrip: (trip: Trip) => write(`trip:${trip.id}`, { ...trip, inviteToken: undefined, publicToken: undefined }),
  removeTrip: (id: string) => {
    try {
      localStorage.removeItem(`${PREFIX}trip:${id}`);
    } catch {
      /* storage blocked */
    }
  },
  clear: () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(PREFIX))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* storage blocked */
    }
  },
};
