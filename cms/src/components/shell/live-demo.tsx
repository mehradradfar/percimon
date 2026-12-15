"use client";

import { useEffect, useRef } from "react";
import { useCms } from "@/lib/data/store";

/**
 * Until the backend exists, this stands in for members writing from the app:
 * when the team replies, the member sometimes answers a few seconds later.
 * Turn it off in Settings → Live demo.
 */
const ANSWERS = ["Perfect, thank you.", "Lovely. Go ahead.", "That works for me.", "Thank you, Elena!", "Great, please confirm once it's booked.", "Can you send a photo?"];

export function LiveDemo() {
  const on = useCms((s) => s.settings.liveDemo);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!on) return;
    let last = new Map(useCms.getState().conversations.map((c) => [c.id, c.messages.at(-1)?.id]));
    const unsub = useCms.subscribe((s) => {
      for (const c of s.conversations) {
        const tail = c.messages.at(-1);
        if (!tail || last.get(c.id) === tail.id) continue;
        if (tail.from === "staff" && tail.kind !== "note" && Math.random() < 0.7) {
          const delay = 3500 + Math.random() * 4000;
          timers.current.push(window.setTimeout(() => useCms.getState().setTyping(c.id), delay - 1800));
          const t = window.setTimeout(() => {
            const st = useCms.getState();
            st.setTyping(null);
            const conv = st.conversations.find((x) => x.id === c.id);
            if (!conv || conv.messages.at(-1)?.id !== tail.id) return;
            st.sendMessage(c.id, { from: "member", kind: "text", text: ANSWERS[Math.floor(Math.random() * ANSWERS.length)] });
            const who = st.members.find((m) => m.id === conv.memberId)?.name.split(" ")[0] ?? "A member";
            st.toast(`${who} replied`, "info");
          }, delay);
          timers.current.push(t);
        }
      }
      last = new Map(s.conversations.map((c) => [c.id, c.messages.at(-1)?.id]));
    });
    return () => { unsub(); timers.current.forEach(clearTimeout); timers.current = []; };
  }, [on]);

  return null;
}
