import type { MouseEvent } from "react";
import Icon from "./Icon";
import { LINKS } from "../lib/links";

// Bottom navigation on phones. Links, so they can also be opened or copied.
export default function TabBar({ section, onNavigate }: { section: string; onNavigate: (path: string) => void }) {
  const go = (e: MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };
  return (
    <nav aria-label="Main" className="tabbar glass grid grid-cols-4 border-t pb-[env(safe-area-inset-bottom)] md:hidden">
      {LINKS.map((link) => {
        const active = section === link.section;
        return (
          <a key={link.path} href={link.path} onClick={(e) => go(e, link.path)} aria-current={active ? "page" : undefined} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? "text-brand-600" : "text-slate-500"}`}>
            <Icon name={link.icon} className="h-6 w-6" />
            {link.label}
          </a>
        );
      })}
    </nav>
  );
}
