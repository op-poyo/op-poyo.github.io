import { Download } from "lucide-react";
import { HAS_CV, SITE } from "@/data/site";
import { GitHubIcon } from "@/components/icons";
import { EmailAction } from "@/components/email-action";
import { HeroScreen } from "@/components/hero-screen";
import { BlurFade } from "@/components/blur-fade";
import { BentoCard } from "@/components/bento-card";
import { SkillsGraphTile } from "@/components/skills-graph-tile";
import { ProjectsGrid } from "@/components/projects-grid";
import { ExperienceTile } from "@/components/experience-tile";
import { AchievementsTile } from "@/components/achievements-tile";
import { ContactTile } from "@/components/contact-tile";
import { FloatingDock } from "@/components/floating-dock";
import { ForestBackground } from "@/components/forest-background";
import { BirdFlock } from "@/components/bird-flock";
import { ScrollSnapController } from "@/components/scroll-snap-controller";

export default function HomePage() {
  return (
    <div id="top" className="relative min-h-screen overflow-x-clip">
      <ScrollSnapController />
      <ForestBackground />
      <BirdFlock />

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Opening Start Screen: minimal centered name & title with scroll-out transition */}
        <HeroScreen />

        {/* Wide Bento Grid */}
        <section id="bento" aria-label="Overview" className="scroll-mt-6 pt-6 pb-28">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Row 1: Unified full-width Intro & Summary card */}
            <BlurFade delay={0.05} className="md:col-span-12">
              <BentoCard className="flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                      {SITE.name}
                    </h2>
                    <span className="rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-2.5 py-0.5 font-mono text-xs font-medium text-[var(--accent-soft-text)]">
                      @{SITE.handle}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    {SITE.degree} · {SITE.location}
                  </p>
                </div>

                <div className="max-w-3xl space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {SITE.about.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-card)]/75 bg-[var(--bg-page)]/55 px-3.5 py-2.5 text-xs">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent-soft-text)]">
                    Currently
                  </span>
                  <span className="h-3 w-px bg-[var(--border-card)]" />
                  <span className="text-[var(--text-secondary)]">
                    {SITE.currently}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border-card)]/70 pt-4">
                  {HAS_CV && (
                  <a
                    href={SITE.cvUrl}
                    download
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-strong)] px-4 py-2 text-xs font-medium text-[#f6f2e9] transition-opacity hover:opacity-90 dark:text-[#141210]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download CV
                  </a>
                  )}
                  <a
                    href={SITE.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/80 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-soft-border)] hover:bg-[var(--accent-soft-bg)]"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                  <EmailAction variant="compact" />
                </div>
              </BentoCard>
            </BlurFade>

            {/* Row 2: Interactive Skills Graph (full 12-col width) */}
            <BlurFade delay={0.14} className="md:col-span-12">
              <SkillsGraphTile />
            </BlurFade>

            {/* Row 3: Selected Projects (2×2 grid that expands over all 4 on delayed hover) */}
            <BlurFade delay={0.18} className="md:col-span-12">
              <ProjectsGrid />
            </BlurFade>

            {/* Row 4: Experience / Quick CV (8 cols) + Achievements (4 cols) */}
            <BlurFade delay={0.22} className="md:col-span-8">
              <ExperienceTile />
            </BlurFade>
            <BlurFade delay={0.26} className="md:col-span-4">
              <AchievementsTile />
            </BlurFade>
          </div>
        </section>

        {/* Scroll-in closing Contact section at the very bottom */}
        <ContactTile />
      </main>

      <FloatingDock />
    </div>
  );
}
