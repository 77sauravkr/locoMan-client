import type { Exchange, Location, Message as ChatMessage, Photo } from "../types";
import { useEffect, useRef, useState } from "react";
import Composer from "./Composer";
import Message from "./Message";
import LiveVoice from "./LiveVoice";
import Icon, { type IconName } from "./Icon";
import { api } from "../lib/api";
import { canSpeak, speak, stopSpeaking } from "../lib/speech";
import { downloadFile } from "../lib/download";

const SUGGESTIONS: { text: string; icon: IconName }[] = [
  { text: "Plan a 3-day trip to Jaipur under ₹10,000", icon: "map" },
  { text: "Best street food in Old Delhi", icon: "food" },
  { text: "Goa ya Gokarna: kahan jaana chahiye?", icon: "compass" },
  { text: "Packing list for Ladakh in June", icon: "bag" },
];
const FOLLOW_UPS = ["Day-wise plan banao", "Budget breakdown do", "Local food kya try karun?", "Wahan kaise pahunchun?"];
const PHOTO_QUESTION = "What is this place or thing, and what should a traveller know about it?";

const asMarkdown = (messages: ChatMessage[]) => messages.map((m) => (m.role === "user" ? `**You:** ${m.text}` : m.text)).join("\n\n");

let counter = 0;
const localMessage = (role: ChatMessage["role"], text: string): ChatMessage => ({ id: `local-${++counter}`, role, text });

interface Props {
  chatId: string;
  onChat: (chatId: string, title?: string) => void;
  onChatFailed: (chatId: string) => void;
}

export default function ChatScreen({ chatId, onChat, onChatFailed }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<null | "text" | "voice">(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [image, setImage] = useState<Photo | null>(null);
  const [location, setLocation] = useState<Location | null>(null);
  const [live, setLive] = useState(false);
  const [shared, setShared] = useState("");
  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const follow = useRef(true);

  useEffect(() => {
    const load = new AbortController();
    api
      .loadChat(chatId, load.signal)
      .then((data) => setMessages(data.messages))
      .catch((err) => {
        // 404 means a new chat with nothing saved yet.
        if (err.name !== "AbortError" && err.status !== 404) setError(err.message);
      })
      .finally(() => {
        if (!load.signal.aborted) setLoading(false);
      });
    return () => load.abort();
  }, [chatId]);

  useEffect(
    () => () => {
      abort.current?.abort();
      stopSpeaking();
    },
    [],
  );

  // Follow new text unless the user has scrolled up to read.
  useEffect(() => {
    const el = scroller.current;
    if (el && follow.current) el.scrollTop = el.scrollHeight;
  }, [messages, pending]);

  const onScroll = () => {
    const el = scroller.current!;
    follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const send = async (raw: string) => {
    const photo = image;
    const text = raw.trim() || (photo ? PHOTO_QUESTION : "");
    if (!text || pending || loading) return;
    const question = { ...localMessage("user", text), image: photo?.preview };
    const isNew = messages.length === 0;
    const reply = localMessage("bot", "");
    const controller = new AbortController();
    abort.current = controller;
    follow.current = true;
    setError("");
    setInput("");
    setImage(null);
    setPending("text");
    setMessages((prev) => [...prev, question, reply]);
    // List the chat right away; the server saves it even if the user switches chats.
    if (isNew) onChat(chatId, text.slice(0, 60));
    else onChat(chatId);

    try {
      const body = {
        text,
        ...(photo && { image: { mimeType: photo.mimeType, data: photo.data } }),
        ...(location && { location }),
      };
      const done = await api.streamMessage(chatId, body, {
        signal: controller.signal,
        onDelta: (delta) =>
          setMessages((prev) => prev.map((m) => (m.id === reply.id ? { ...m, text: m.text + delta } : m))),
      });
      onChat(chatId, done.title);
    } catch (caught) {
      const err = caught as Error;
      if (err.name === "AbortError") {
        setMessages((prev) => prev.filter((m) => m.id !== reply.id || m.text));
      } else {
        // Nothing was saved, so remove both bubbles and let the user retry.
        setMessages((prev) => prev.filter((m) => m.id !== question.id && m.id !== reply.id));
        setInput((current) => current || raw);
        setImage((current) => current || photo);
        setError(err.message);
        // Nothing was saved, so a new chat should not stay in the list.
        if (isNew) onChatFailed(chatId);
      }
    }
    setPending(null);
  };

  const sendVoice = async (blob: Blob) => {
    if (!blob.size) return setError("Nothing was recorded.");
    const controller = new AbortController();
    abort.current = controller;
    follow.current = true;
    setError("");
    setPending("voice");
    try {
      const data = await api.sendVoice(chatId, blob, controller.signal);
      addExchange(data);
      speak(data.messages[1].text);
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError((err as Error).message);
    }
    setPending(null);
  };

  const addExchange = (data: Exchange) => {
    follow.current = true;
    setMessages((prev) => [...prev, ...data.messages]);
    onChat(chatId, data.title);
  };

  // Location is asked for only when this is switched on.
  const toggleNearMe = () => {
    if (location) return setLocation(null);
    if (!navigator.geolocation) return setError("Location is not supported in this browser.");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setError("");
        setLocation({ lat: Number(coords.latitude.toFixed(2)), lng: Number(coords.longitude.toFixed(2)) });
      },
      () => setError("Location was blocked. Allow it in your browser settings to use Near me."),
      { timeout: 10_000, maximumAge: 5 * 60_000 },
    );
  };

  const openLive = () => {
    if (!navigator.mediaDevices || !window.MediaRecorder) return setError("Voice is not supported in this browser.");
    // iOS only allows speech after it was started by a tap.
    if (canSpeak()) window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    setError("");
    setLive(true);
  };

  const share = async () => {
    const text = asMarkdown(messages);
    try {
      if (navigator.share) await navigator.share({ title: "My LocoMan trip plan", text });
      else {
        await navigator.clipboard.writeText(text);
        setShared("Copied");
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError("Could not share this chat.");
    }
  };

  // The latest answer becomes the starting point for a saved trip.
  const makeTrip = () => {
    window.history.pushState({ notes: messages.at(-1)!.text.slice(0, 6000) }, "", "/trips");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  const download = () => downloadFile("locoman-trip.md", asMarkdown(messages), "text/markdown");

  return (
    <>
      <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-5 px-4 py-6" aria-live="polite" aria-busy={Boolean(pending)}>
          {loading && <p className="m-auto animate-pulse text-slate-500">Loading chat...</p>}
          {!loading && messages.length === 0 && !pending && (
            <div className="m-auto w-full animate-rise text-center">
              <img src="/favicon.svg" alt="" className="mx-auto mb-5 h-16 w-16 rounded-2xl shadow-float" />
              <h2 className="text-3xl font-bold sm:text-5xl">Where to next?</h2>
              <p className="mt-2 text-lg text-slate-500">Ask by text or tap the mic.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s.text} className="card flex items-center gap-3 p-4 text-left text-sm font-medium transition hover:-translate-y-0.5 hover:shadow-float" onClick={() => send(s.text)}>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-brand-600 dark:bg-slate-800 dark:text-brand-400"><Icon name={s.icon} /></span>
                    {s.text}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <Message key={m.id} role={m.role} text={m.text} image={m.image} hasImage={m.hasImage} streaming={pending === "text" && i === messages.length - 1} />
          ))}
          {!pending && messages.at(-1)?.role === "bot" && (
            <div className="flex flex-wrap items-center gap-2">
              <button className="chip !border-brand-500 font-medium !text-brand-600" onClick={makeTrip}>Save as trip</button>
              {FOLLOW_UPS.map((q) => (
                <button key={q} className="chip" onClick={() => send(q)}>{q}</button>
              ))}
              <button className="chip flex items-center gap-1" onClick={share}><Icon name="share" className="h-4 w-4" /> {shared || "Share"}</button>
              <button className="chip" onClick={download}>Download</button>
            </div>
          )}
          {pending === "voice" && <p className="animate-pulse text-slate-500">Listening to your message...</p>}
        </div>
      </div>
      {error && (
        <div role="alert" className="mx-auto mb-2 w-full max-w-3xl px-3">
          <p className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>
        </div>
      )}
      <Composer input={input} setInput={setInput} image={image} setImage={setImage} nearMe={location} onToggleNearMe={toggleNearMe} busy={Boolean(pending) || loading} canStop={pending === "text"} onSend={send} onStop={() => abort.current?.abort()} onRecorded={sendVoice} onLive={openLive} onError={setError} />
      {live && <LiveVoice chatId={chatId} onExchange={addExchange} onClose={() => setLive(false)} />}
    </>
  );
}
