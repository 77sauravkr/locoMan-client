import { parseSse } from "./sse";
import type { Chat, Exchange, ForecastDay, Idea, Message, NewExpense, PackingItem, PublicPlan, Trip, TripChanges, TripDay, TripSummary, User } from "../types";

export class ApiError extends Error {
  // 0 means the server could not be reached.
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Options = Omit<RequestInit, "body"> & { json?: unknown; body?: BodyInit };

async function send(path: string, { json, ...options }: Options = {}) {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      ...(json !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(json) }),
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError("Cannot reach the server. Check your connection.", 0);
  }
  if (res.ok) return res;
  const data = await res.json().catch(() => ({}));
  // Login failures also return 401, so only other routes mean the session ended.
  const publicAuth = ["/auth/login", "/auth/register", "/auth/reset", "/auth/google", "/auth/me"].includes(path);
  if (res.status === 401 && !publicAuth) window.dispatchEvent(new Event("session-expired"));
  throw new ApiError(data.error || "Server is unavailable. Please try again.", res.status);
}

// The type argument states what the server promises to return for that route.
const json = async <T>(path: string, options?: Options): Promise<T> => (await send(path, options)).json();

type Session = { user: User; recoveryCode?: string };
type Credentials = { username: string; password: string };
type TripReply = { trip: Trip };
type Done = { success: boolean };
type StreamDone = Exchange & { done: true };

const chatPath = (id: string) => `/chats/${encodeURIComponent(id)}`;
const tripPath = (id: string) => `/trips/${encodeURIComponent(id)}`;

export const api = {
  me: () => json<{ user: User }>("/auth/me"),
  login: (body: Credentials) => json<Session>("/auth/login", { method: "POST", json: body }),
  register: (body: Credentials) => json<Session>("/auth/register", { method: "POST", json: body }),
  logout: () => json<Done>("/auth/logout", { method: "POST" }),
  config: () => json<{ googleClientId: string | null }>("/config"),
  reset: (body: { username: string; recoveryCode: string; newPassword: string }) => json<Session>("/auth/reset", { method: "POST", json: body }),
  google: (credential: string) => json<Session>("/auth/google", { method: "POST", json: { credential } }),
  changePassword: (body: object) => json<Session>("/auth/password", { method: "POST", json: body }),
  newRecoveryCode: (password: unknown) => json<{ recoveryCode: string }>("/auth/recovery-code", { method: "POST", json: { password } }),
  deleteAccount: (body: object) => json<Done>("/auth/account", { method: "DELETE", json: body }),
  listTrips: () => json<{ trips: TripSummary[] }>("/trips"),
  tripStamp: (id: string) => json<{ updatedAt: string }>(`${tripPath(id)}/stamp`),
  vote: (id: string, itemId: string, on: boolean) => json<TripReply>(`${tripPath(id)}/items/${encodeURIComponent(itemId)}/vote`, { method: on ? "PUT" : "DELETE" }),
  addComment: (id: string, itemId: string, text: string) => json<TripReply>(`${tripPath(id)}/items/${encodeURIComponent(itemId)}/comments`, { method: "POST", json: { text } }),
  removeComment: (id: string, commentId: string) => json<TripReply>(`${tripPath(id)}/comments/${encodeURIComponent(commentId)}`, { method: "DELETE" }),
  setPublic: (id: string, on: boolean) => json<TripReply>(`${tripPath(id)}/public`, { method: on ? "POST" : "DELETE" }),
  publicTrip: (token: string) => json<{ trip: PublicPlan }>(`/public/trips/${encodeURIComponent(token)}`),
  rates: (base: string) => json<{ base: string; rates: Record<string, number> }>(`/places/rates?base=${encodeURIComponent(base)}`),
  recommend: (body: object) => json<{ suggestions: Idea[] }>("/trips/recommend", { method: "POST", json: body }),
  reviseTrip: (id: string, instruction: string) => json<{ days: TripDay[] }>(`${tripPath(id)}/revise`, { method: "POST", json: { instruction } }),
  suggestPacking: (id: string) => json<{ items: PackingItem[] }>(`${tripPath(id)}/packing`, { method: "POST" }),
  createTrip: (body: object) => json<TripReply>("/trips", { method: "POST", json: body }),
  generateTrip: (body: object) => json<TripReply>("/trips/generate", { method: "POST", json: body }),
  getTrip: (id: string) => json<TripReply>(tripPath(id)),
  saveTrip: (id: string, body: TripChanges) => json<TripReply>(tripPath(id), { method: "PATCH", json: body }),
  deleteTrip: (id: string) => json<Done>(tripPath(id), { method: "DELETE" }),
  joinTrip: (token: string) => json<{ id: string }>("/trips/join", { method: "POST", json: { token } }),
  createInvite: (id: string) => json<TripReply>(`${tripPath(id)}/invite`, { method: "POST" }),
  removeInvite: (id: string) => json<TripReply>(`${tripPath(id)}/invite`, { method: "DELETE" }),
  removeMember: (id: string, userId: string) => json<Partial<TripReply>>(`${tripPath(id)}/members/${encodeURIComponent(userId)}`, { method: "DELETE" }),
  addExpense: (id: string, body: NewExpense) => json<TripReply>(`${tripPath(id)}/expenses`, { method: "POST", json: body }),
  removeExpense: (id: string, expenseId: string) => json<TripReply>(`${tripPath(id)}/expenses/${encodeURIComponent(expenseId)}`, { method: "DELETE" }),
  weather: (place: string) => json<{ place: string; days: ForecastDay[] }>(`/places/weather?q=${encodeURIComponent(place)}`),
  locate: (place: string) => json<{ lat: number; lng: number; label: string }>(`/places/locate?q=${encodeURIComponent(place)}`),
  listChats: () => json<{ chats: Chat[] }>("/chats"),
  loadChat: (id: string, signal: AbortSignal) => json<{ messages: Message[] }>(chatPath(id), { signal }),
  renameChat: (id: string, title: string) => json<{ title: string }>(chatPath(id), { method: "PATCH", json: { title } }),
  deleteChat: (id: string) => json<Done>(chatPath(id), { method: "DELETE" }),
  sendVoice(id: string, blob: Blob, signal: AbortSignal) {
    const body = new FormData();
    body.append("audio", blob, "voice");
    return json<Exchange>(`${chatPath(id)}/voice`, { method: "POST", body, signal });
  },
  async streamMessage(id: string, body: object, { signal, onDelta }: { signal: AbortSignal; onDelta: (delta: string) => void }): Promise<StreamDone> {
    const res = await send(`${chatPath(id)}/messages`, { method: "POST", json: body, signal });
    const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      const parsed = parseSse(buffer + value);
      buffer = parsed.rest;
      for (const event of parsed.events) {
        if (event.error) throw new ApiError(event.error, 502);
        if (event.done) return event as unknown as StreamDone;
        onDelta(event.delta!);
      }
    }
    throw new ApiError("The reply was interrupted. Please try again.", 0);
  },
};
