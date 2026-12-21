import { ArrowUpRight, Download, Mail } from "lucide-react";
import { SITE } from "@/data/site";
import { GitHubIcon } from "@/components/icons";
import { HeroScreen } from "@/components/hero-screen";
import { BlurFade } from "@/components/blur-fade";
import { BentoCard } from "@/components/bento-card";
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
        <section id="bento" aria-label="Overview" className="scroll-mt-6 pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Row 1: Unified full-width Intro & Summary card */}
            <BlurFade delay={0.05} className="md:col-span-12">
              <BentoCard className="flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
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

                  <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[var(--accent-soft-text)]">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-70" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
                    </span>
                    {SITE.availability}
                  </span>
                </div>

                <div className="max-w-3xl space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {SITE.about.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {SITE.interests.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--accent-soft-border)]/80 bg-[var(--accent-soft-bg)]/70 px-2.5 py-1 font-mono text-[11px] text-[var(--accent-soft-text)]"
                    >
                      {tag}
                    </span>
                  ))}
                  {SITE.achievements.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[var(--bronze)]/40 bg-[var(--bronze)]/10 px-2.5 py-1 font-mono text-[11px] text-[var(--bronze)]"
                    >
                      {item}
                    </span>
                  ))}
                  {SITE.hobbies.map((hobby) => (
                    <span
                      key={hobby}
                      className="rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/70 px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                    >
                      {hobby}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border-card)]/70 pt-4">
                  <a
                    href={SITE.cvUrl}
                    download
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-strong)] px-4 py-2 text-xs font-medium text-[#f6f2e9] transition-opacity hover:opacity-90 dark:text-[#141210]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download CV
                  </a>
                  <a
                    href={SITE.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/80 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-soft-border)] hover:bg-[var(--accent-soft-bg)]"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/80 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-soft-border)] hover:bg-[var(--accent-soft-bg)]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </a>
                </div>
              </BentoCard>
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
