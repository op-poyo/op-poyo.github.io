"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Copy,
  Download,
  FolderGit2,
  Home,
  Mail,
  Moon,
  Network,
  Search,
  Sun,
  User,
} from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { SITE } from "@/data/site";
import { toggleThemeWithTransition } from "@/lib/theme-transition";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  group: "Navigate" | "Projects" | "Actions";
  label: string;
  hint?: string;
  keywords?: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { resolvedTheme, setTheme } = useTheme();

  const isDark = resolvedTheme === "dark";

  const scrollToId = useCallback((id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({
      top: id === "top" ? 0 : Math.max(0, el.offsetTop - 24),
      behavior: "smooth",
    });
  }, []);

  const items = useMemo<CommandItem[]>(() => {
    const nav: CommandItem[] = [
      {
        id: "nav-top",
        group: "Navigate",
        label: "Start Screen",
        hint: "#top",
        keywords: "home hero top",
        icon: <Home className="h-3.5 w-3.5" />,
        run: () => scrollToId("top"),
      },
      {
        id: "nav-about",
        group: "Navigate",
        label: "Overview & About",
        hint: "#bento",
        keywords: "bio summary intro ucl",
        icon: <User className="h-3.5 w-3.5" />,
        run: () => scrollToId("bento"),
      },
      {
        id: "nav-skills",
        group: "Navigate",
        label: "Skills Graph",
        hint: "#skills",
        keywords: "languages topics python pytorch",
        icon: <Network className="h-3.5 w-3.5" />,
        run: () => scrollToId("skills"),
      },
      {
        id: "nav-projects",
        group: "Navigate",
        label: "Selected Projects",
        hint: "#projects",
        keywords: "built work repos",
        icon: <FolderGit2 className="h-3.5 w-3.5" />,
        run: () => scrollToId("projects"),
      },
      {
        id: "nav-experience",
        group: "Navigate",
        label: "Experience & Education",
        hint: "#experience",
        keywords: "timeline cv work ucl",
        icon: <Briefcase className="h-3.5 w-3.5" />,
        run: () => scrollToId("experience"),
      },
      {
        id: "nav-contact",
        group: "Navigate",
        label: "Contact",
        hint: "#contact",
        keywords: "email connect reach out",
        icon: <Mail className="h-3.5 w-3.5" />,
        run: () => scrollToId("contact"),
      },
    ];

    const projects: CommandItem[] = SITE.projects.map((project) => ({
      id: `proj-${project.title}`,
      group: "Projects",
      label: project.title,
      hint: project.tags.slice(0, 2).join(" · "),
      keywords: `${project.summary} ${project.tags.join(" ")}`,
      icon: <ArrowUpRight className="h-3.5 w-3.5" />,
      run: () => {
        setOpen(false);
        if (project.repo) {
          window.open(project.repo, "_blank", "noopener,noreferrer");
        } else {
          scrollToId("projects");
        }
      },
    }));

    const actions: CommandItem[] = [
      {
        id: "act-theme",
        group: "Actions",
        label: isDark ? "Switch to Light Mode" : "Switch to Dark Mode",
        hint: isDark ? "Cream" : "Espresso",
        keywords: "theme dark light appearance",
        icon: isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />,
        run: () => {
          setOpen(false);
          toggleThemeWithTransition(isDark ? "light" : "dark", setTheme);
        },
      },
      {
        id: "act-copy-email",
        group: "Actions",
        label: copied ? "Email Copied!" : `Copy Email (${SITE.email})`,
        hint: "Clipboard",
        keywords: "mail address contact",
        icon: copied ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />,
        run: async () => {
          try {
            await navigator.clipboard.writeText(SITE.email);
            setCopied(true);
            window.setTimeout(() => {
              setCopied(false);
              setOpen(false);
            }, 700);
          } catch {
            setOpen(false);
          }
        },
      },
      {
        id: "act-cv",
        group: "Actions",
        label: "Download CV",
        hint: "PDF",
        keywords: "resume cv pdf",
        icon: <Download className="h-3.5 w-3.5" />,
        run: () => {
          setOpen(false);
          const a = document.createElement("a");
          a.href = SITE.cvUrl;
          a.download = "";
          a.click();
        },
      },
      {
        id: "act-github",
        group: "Actions",
        label: "Open GitHub Profile",
        hint: `@${SITE.handle}`,
        keywords: "github code repos",
        icon: <GitHubIcon className="h-3.5 w-3.5" />,
        run: () => {
          setOpen(false);
          window.open(SITE.socials.github, "_blank", "noopener,noreferrer");
        },
      },
    ];

    return [...nav, ...projects, ...actions];
  }, [copied, isDark, scrollToId, setTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = `${item.label} ${item.hint ?? ""} ${item.keywords ?? ""} ${item.group}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
    }
  };

  const groups: CommandItem["group"][] = ["Navigate", "Projects", "Actions"];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/35 px-4 pt-[14vh] backdrop-blur-sm dark:bg-black/55"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] shadow-2xl shadow-black/20 dark:shadow-black/50"
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--border-card)] px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to section, project, or action..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <kbd className="rounded border border-[var(--border-card)] bg-[var(--bg-page)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-8 text-center font-mono text-xs text-[var(--text-muted)]">
                  No matching commands.
                </p>
              ) : (
                groups.map((group) => {
                  const groupItems = filtered.filter((item) => item.group === group);
                  if (!groupItems.length) return null;
                  return (
                    <div key={group} className="mb-2 last:mb-0">
                      <span className="block px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {group}
                      </span>
                      {groupItems.map((item) => {
                        const globalIdx = filtered.indexOf(item);
                        const active = globalIdx === selectedIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setSelectedIndex(globalIdx)}
                            onClick={item.run}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                              active
                                ? "bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]"
                                : "text-[var(--text-secondary)] hover:bg-[var(--bg-page)]/60"
                            )}
                          >
                            <span className="flex items-center gap-2.5 font-medium">
                              <span
                                className={cn(
                                  "flex h-6 w-6 items-center justify-center rounded-lg border",
                                  active
                                    ? "border-[var(--accent-soft-border)] bg-[var(--bg-page)]/80 text-[var(--accent-strong)]"
                                    : "border-[var(--border-card)] bg-[var(--bg-page)]/60 text-[var(--text-muted)]"
                                )}
                              >
                                {item.icon}
                              </span>
                              <span>{item.label}</span>
                            </span>
                            {item.hint && (
                              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                                {item.hint}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-card)] bg-[var(--bg-page)]/50 px-4 py-2 font-mono text-[10px] text-[var(--text-muted)]">
              <span>↑↓ navigate · ↵ select</span>
              <span>⌘K / Ctrl+K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
