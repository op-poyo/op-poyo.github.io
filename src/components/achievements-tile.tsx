"use client";

import { Trophy } from "lucide-react";
import { SITE } from "@/data/site";
import { BentoCard } from "./bento-card";

export function AchievementsTile() {
  return (
    <BentoCard id="achievements" className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-soft-text)]">
            Honours &amp; Awards
          </span>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Achievements
          </h2>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-page)]/70 text-[var(--bronze)]">
          <Trophy className="h-4 w-4" />
        </span>
      </div>

      <ul className="divide-y divide-[var(--border-card)]/60">
        {SITE.achievementList.map((item) => {
          const isGold = item.result.toLowerCase().includes("gold");
          return (
            <li
              key={item.title}
              className="flex items-center justify-between gap-2.5 py-2 first:pt-0 last:pb-0"
            >
              <span className="text-xs font-medium text-[var(--text-primary)]">
                {item.title}
              </span>
              <span
                className={
                  isGold
                    ? "shrink-0 rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-soft-text)]"
                    : "shrink-0 rounded-full border border-[var(--bronze)]/35 bg-[var(--bronze)]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--bronze)]"
                }
              >
                {item.result}
              </span>
            </li>
          );
        })}
      </ul>
    </BentoCard>
  );
}
