import type { User } from "../types";
import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";

const SCRIPT = "https://accounts.google.com/gsi/client";

// The parts of Google's sign-in script that are used here.
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void;
          renderButton(parent: HTMLElement, options: object): void;
        };
      };
    };
  }
}

function loadScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise<unknown>((resolve, reject) => {
    const script = Object.assign(document.createElement("script"), { src: SCRIPT, async: true, onload: resolve, onerror: reject });
    document.head.appendChild(script);
  });
}

// Shown only when the server has a Google client id. Google's script is loaded only then.
interface Props {
  onAuth: (user: User, recoveryCode?: string) => void;
  onError: (message: string) => void;
}

export default function GoogleButton({ onAuth, onError }: Props) {
  const [clientId, setClientId] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onAuth, onError });

  useEffect(() => {
    handlers.current = { onAuth, onError };
  });

  useEffect(() => {
    let active = true;
    api.config().then((c) => active && setClientId(c.googleClientId)).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!clientId) return;
    loadScript()
      .then(() => {
        window.google!.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) =>
            api.google(credential).then((d) => handlers.current.onAuth(d.user), (err) => handlers.current.onError(err.message)),
        });
        if (box.current) window.google!.accounts.id.renderButton(box.current, { theme: "outline", size: "large", width: 280 });
      })
      .catch(() => handlers.current.onError("Google sign-in could not load."));
  }, [clientId]);

  return clientId ? <div ref={box} className="mt-4 flex justify-center" /> : null;
}
