import { useEffect, useState } from "react";

// Not in the standard DOM types yet.
interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

let saved: InstallPromptEvent | null = null;
const listeners = new Set<(event: InstallPromptEvent | null) => void>();

// The browser offers installation once, possibly before any component is listening.
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  saved = event as InstallPromptEvent;
  listeners.forEach((notify) => notify(saved));
});

export function useInstall() {
  const [event, setEvent] = useState(saved);
  useEffect(() => {
    listeners.add(setEvent);
    return () => {
      listeners.delete(setEvent);
    };
  }, []);
  if (!event) return null;
  return async () => {
    await event.prompt();
    saved = null;
    setEvent(null);
  };
}
