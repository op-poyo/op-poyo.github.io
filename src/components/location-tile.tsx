"use client";

import { useEffect, useState } from "react";
import { MapPin, Clock } from "lucide-react";
import { SITE } from "@/data/site";
import { BentoCard } from "./bento-card";

export function LocationTile() {
  const [time, setTime] = useState<string>("--:--:--");

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: SITE.timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date());

    setTime(format());
    const id = setInterval(() => setTime(format()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <BentoCard className="flex h-full flex-col justify-between gap-6">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-2.5 py-1 text-xs font-medium text-[var(--accent-soft-text)]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
          </span>
          {SITE.availability}
        </span>
        <MapPin className="h-4 w-4 text-[var(--bronze)]" />
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline gap-2 font-mono text-2xl font-medium tracking-tight text-[var(--text-primary)]">
          <span>{time}</span>
          <span className="text-xs font-normal text-[var(--text-muted)]">GMT</span>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">{SITE.location}</p>
      </div>

      <div className="flex items-center gap-2 border-t border-[var(--border-card)]/70 pt-3 text-xs text-[var(--text-secondary)]">
        <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
        <span className="truncate">{SITE.status}</span>
      </div>
    </BentoCard>
  );
}
