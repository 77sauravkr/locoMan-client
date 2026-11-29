// What the API returns. Amounts are whole paise.
export interface User {
  _id: string;
  username: string;
  hasPassword?: boolean;
  hasRecovery?: boolean;
}

export interface Chat {
  chatId: string;
  title: string;
}

export interface Message {
  id: string;
  role: "user" | "bot";
  text: string;
  hasImage?: boolean;
  // A preview of a photo just sent; never comes from the server.
  image?: string;
}

export interface Exchange {
  title: string;
  messages: Message[];
}

export interface TripItem {
  id?: string;
  time?: string;
  name: string;
  notes?: string;
  lat?: number;
  lng?: number;
}

export interface TripDay {
  title: string;
  items: TripItem[];
}

export interface PackingItem {
  id?: string;
  text: string;
  done: boolean;
}

export interface Vote {
  itemId: string;
  mine: boolean;
}

export interface Comment {
  id: string;
  itemId: string;
  name: string;
  text: string;
  canDelete: boolean;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  splitAmong: string[];
}

export type NewExpense = Omit<Expense, "id">;

export interface TripSummary {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  role: "owner" | "member";
}

export interface PublicPlan {
  title: string;
  destination: string;
  startDate: string;
  days: TripDay[];
}

export interface Trip extends PublicPlan, TripSummary {
  packing: PackingItem[];
  votes: Vote[];
  comments: Comment[];
  updatedAt: string;
  people: string[];
  expenses: Expense[];
  members: { id: string; name: string }[];
  version: number;
  inviteToken?: string | null;
  publicToken?: string | null;
}

export type TripChanges = Partial<Pick<Trip, "title" | "destination" | "startDate" | "days" | "people" | "packing">> & {
  version?: number;
};

export interface Idea {
  place: string;
  why: string;
  cost: string;
  bestTime: string;
  highlights: string[];
}

export interface ForecastDay {
  date: string;
  code: number;
  max: number;
  min: number;
  rain: number | null;
}

export interface Photo {
  mimeType: string;
  data: string;
  preview: string;
}

export interface Location {
  lat: number;
  lng: number;
}
