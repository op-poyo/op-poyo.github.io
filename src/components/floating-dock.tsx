"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
  type MotionValue,
} from "motion/react";
import { useTheme } from "next-themes";
import { Home, Network, FolderGit2, Briefcase, Mail, Sun, Moon } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { SITE } from "@/data/site";
import { toggleThemeWithTransition } from "@/lib/theme-transition";

interface DockItemConfig {
  label: string;
  href?: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  icon: React.ReactNode;
}

function DockIcon({
  mouseX,
  item,
}: {
  mouseX: MotionValue<number>;
  item: DockItemConfig;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-110, 0, 110], [40, 56, 40]);
  const width = useSpring(widthSync, { mass: 0.12, stiffness: 220, damping: 16 });

  const inner = (
    <motion.div
      ref={ref}
      style={{ width, height: width }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex aspect-square items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-page)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-soft-border)] hover:bg-[var(--accent-soft-bg)] hover:text-[var(--accent-soft-text)]"
    >
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.94 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border border-[var(--border-card)] bg-[var(--bg-card)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] shadow-sm"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {item.icon}
    </motion.div>
  );

  if (item.href) {
    return (
      <a
        href={item.href}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noreferrer" : undefined}
        aria-label={item.label}
      >
        {inner}
      </a>
    );
  }

  return (
    <button type="button" onClick={item.onClick} aria-label={item.label}>
      {inner}
    </button>
  );
}

export function FloatingDock() {
  const mouseX = useMotionValue(Infinity);
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setMounted(true);

    const updateVisibility = () => {
      const contact = document.getElementById("contact");
      const inHero = window.scrollY <= window.innerHeight * 0.45;
      const inContact = contact
        ? window.scrollY + window.innerHeight * 0.55 >= contact.offsetTop
        : false;
      setVisible(!inHero && !inContact);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);
    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const navItems: DockItemConfig[] = [
    { label: "Top", href: "#top", icon: <Home className="h-4 w-4" /> },
    { label: "Skills", href: "#skills", icon: <Network className="h-4 w-4" /> },
    { label: "Projects", href: "#projects", icon: <FolderGit2 className="h-4 w-4" /> },
    { label: "Experience", href: "#experience", icon: <Briefcase className="h-4 w-4" /> },
    { label: "Contact", href: "#contact", icon: <Mail className="h-4 w-4" /> },
  ];

  const utilItems: DockItemConfig[] = [
    {
      label: "GitHub",
      href: SITE.socials.github,
      external: true,
      icon: <GitHubIcon className="h-4 w-4" />,
    },
    {
      label: isDark ? "Light mode" : "Dark mode",
      onClick: (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        toggleThemeWithTransition(isDark ? "light" : "dark", setTheme, {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        });
      },
      icon: isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
    },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <motion.nav
        aria-label="Quick navigation dock"
        aria-hidden={!visible}
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 24 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`flex h-14 items-end gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-3 pb-2 shadow-lg shadow-black/5 backdrop-blur-md dark:shadow-black/35 ${
          visible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {navItems.map((item) => (
          <DockIcon key={item.label} mouseX={mouseX} item={item} />
        ))}
        <div className="mx-1 mb-2.5 h-5 w-px bg-[var(--border-card)]" />
        {utilItems.map((item) => (
          <DockIcon key={item.label} mouseX={mouseX} item={item} />
        ))}
      </motion.nav>
    </div>
  );
}
