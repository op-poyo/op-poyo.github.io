import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/site";
import { HeroScreen } from "@/components/hero-screen";
import { BlurFade } from "@/components/blur-fade";
import { BentoCard } from "@/components/bento-card";
import { LocationTile } from "@/components/location-tile";
import { FunTile } from "@/components/fun-tile";
import { SkillsGraphTile } from "@/components/skills-graph-tile";
import { ExperienceTile } from "@/components/experience-tile";
import { ContactTile } from "@/components/contact-tile";
import { FloatingDock } from "@/components/floating-dock";
import { ForestBackground } from "@/components/forest-background";

export default function HomePage() {
  return (
    <div id="top" className="relative min-h-screen pb-24">
      <ForestBackground />

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Opening Start Screen: minimal centered name & title with scroll-out transition */}
        <HeroScreen />

        {/* Wide Bento Grid */}
        <section id="bento" aria-label="Overview" className="scroll-mt-10 pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Row 1: About (8 cols) + Location/Status (4 cols) */}
            <BlurFade delay={0.05} className="md:col-span-8">
              <BentoCard className="flex h-full flex-col justify-between gap-5">
                <div className="space-y-3">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-soft-text)]">
                    About
                  </span>
                  <div className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {SITE.about.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SITE.interests.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--accent-soft-border)]/80 bg-[var(--accent-soft-bg)]/70 px-2.5 py-1 font-mono text-[11px] text-[var(--accent-soft-text)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </BentoCard>
            </BlurFade>

            <BlurFade delay={0.1} className="md:col-span-4">
              <LocationTile />
            </BlurFade>

            {/* Row 2: Interactive Skills Graph (full 12-col width) */}
            <BlurFade delay={0.14} className="md:col-span-12">
              <SkillsGraphTile />
            </BlurFade>

            {/* Row 3: Selected Projects (2×2 grid across full 12-col width) */}
            <BlurFade delay={0.18} className="md:col-span-12">
              <section id="projects" aria-label="Selected projects" className="space-y-3 pt-2">
                <div className="flex items-baseline justify-between px-1">
                  <div>
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-soft-text)]">
                      Selected Work
                    </span>
                    <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                      Things I&apos;ve built
                    </h2>
                  </div>
                  <a
                    href={SITE.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent-soft-text)]"
                  >
                    All repos
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {SITE.projects.map((project) => (
                    <BentoCard
                      key={project.title}
                      className="flex flex-col justify-between gap-5 transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-mono text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                            {project.title}
                          </h3>
                          <span className="font-mono text-xs text-[var(--bronze)]">
                            {project.year}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                          {project.summary}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-[var(--border-card)]/80 bg-[var(--bg-page)]/65 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-3 border-t border-[var(--border-card)]/70 pt-3 text-xs font-medium">
                          {project.repo && (
                            <a
                              href={project.repo}
                              target="_blank"
                              rel="noreferrer"
                              className="group/item inline-flex items-center gap-1 text-[var(--accent-soft-text)] transition-opacity hover:opacity-80"
                            >
                              Source
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                            </a>
                          )}
                          {project.demo && (
                            <a
                              href={project.demo}
                              target="_blank"
                              rel="noreferrer"
                              className="group/item inline-flex items-center gap-1 text-[var(--bronze)] transition-opacity hover:opacity-80"
                            >
                              Live
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </BentoCard>
                  ))}
                </div>
              </section>
            </BlurFade>

            {/* Row 4: Experience / Quick CV (7 cols) + Fun / Playground (5 cols) */}
            <BlurFade delay={0.22} className="md:col-span-7">
              <ExperienceTile />
            </BlurFade>

            <BlurFade delay={0.26} className="md:col-span-5">
              <FunTile />
            </BlurFade>
          </div>
        </section>

        {/* Scroll-in closing Contact section at the very bottom */}
        <ContactTile />

        <footer className="flex items-center justify-between px-1 pb-6 text-xs text-[var(--text-muted)]">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <span className="font-mono">op-poyo.github.io</span>
        </footer>
      </main>

      <FloatingDock />
    </div>
  );
}
