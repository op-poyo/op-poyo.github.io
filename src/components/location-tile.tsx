import { SITE } from "@/data/site";
import { BentoCard } from "./bento-card";

export function LocationTile() {
  return (
    <BentoCard className="flex h-full flex-col justify-between gap-5">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[var(--accent-soft-text)]">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
          </span>
          {SITE.availability}
        </span>

        <div className="space-y-0.5">
          <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            {SITE.name}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{SITE.degree}</p>
          <p className="font-mono text-xs text-[var(--text-muted)]">
            {SITE.location}
          </p>
        </div>
      </div>

      <div className="space-y-2 border-t border-[var(--border-card)]/70 pt-3.5">
        <span className="block font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent-soft-text)]">
          Achievements
        </span>
        <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
          {SITE.achievements.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--bronze)]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2 border-t border-[var(--border-card)]/70 pt-3.5">
        <span className="block font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Hobbies
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SITE.hobbies.map((hobby) => (
            <span
              key={hobby}
              className="rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/70 px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
            >
              {hobby}
            </span>
          ))}
        </div>
      </div>
    </BentoCard>
  );
}
