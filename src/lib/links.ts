import type { IconName } from "../components/Icon";

export const LINKS: { path: string; section: string; label: string; icon: IconName }[] = [
  { path: "/", section: "", label: "Chat", icon: "chat" },
  { path: "/discover", section: "discover", label: "Discover", icon: "compass" },
  { path: "/trips", section: "trips", label: "My trips", icon: "map" },
  { path: "/account", section: "account", label: "Account", icon: "user" },
];
