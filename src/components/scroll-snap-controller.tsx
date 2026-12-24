"use client";

import { useEffect } from "react";

export function ScrollSnapController() {
  useEffect(() => {
    let jumping = false;
    let lastScrollY = window.scrollY;
    let scrollDir: "down" | "up" = "down";
    let settleTimer: number | null = null;
    let touchStartY: number | null = null;
    let touchStartScrollY = 0;

    const getMetrics = () => {
      const bento = document.getElementById("bento");
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const bentoTop = bento ? Math.max(0, bento.offsetTop - 24) : window.innerHeight;
      const bentoEnd = bento
        ? Math.max(
            bentoTop,
            bento.offsetTop + bento.offsetHeight - window.innerHeight + 32
          )
        : Math.max(0, maxScroll - window.innerHeight);

      return { bentoTop, bentoEnd, contactTop: maxScroll };
    };

    const jumpTo = (top: number) => {
      if (jumping) return;
      jumping = true;
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      window.scrollTo({ top, behavior: "smooth" });
      window.setTimeout(() => {
        jumping = false;
      }, 800);
    };

    const settleInZones = () => {
      if (jumping) return;
      const yNow = window.scrollY;
      const { bentoTop, bentoEnd, contactTop } = getMetrics();

      // Top transition zone: title <-> bento
      if (bentoTop >= 80 && yNow > 12 && yNow < bentoTop - 12) {
        const p = yNow / bentoTop;
        if (scrollDir === "down") {
          jumpTo(p > 0.12 ? bentoTop : 0);
        } else {
          jumpTo(p < 0.88 ? 0 : bentoTop);
        }
        return;
      }

      // Bottom transition zone: bento <-> contact
      const bottomSpan = contactTop - bentoEnd;
      if (bottomSpan >= 80 && yNow > bentoEnd + 12 && yNow < contactTop - 12) {
        const p = (yNow - bentoEnd) / bottomSpan;
        if (scrollDir === "down") {
          jumpTo(p > 0.14 ? contactTop : bentoEnd);
        } else {
          jumpTo(p < 0.86 ? bentoEnd : contactTop);
        }
      }
    };

    const onScroll = () => {
      const yNow = window.scrollY;
      if (yNow > lastScrollY + 1) {
        scrollDir = "down";
      } else if (yNow < lastScrollY - 1) {
        scrollDir = "up";
      }
      lastScrollY = yNow;

      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
      }
      settleTimer = window.setTimeout(settleInZones, 140);
    };

    const onWheel = (e: WheelEvent) => {
      if (jumping) {
        e.preventDefault();
        return;
      }
      const yNow = window.scrollY;
      const { bentoTop, bentoEnd, contactTop } = getMetrics();

      if (e.deltaY > 8) {
        if (bentoTop >= 80 && yNow < bentoTop * 0.25) {
          e.preventDefault();
          jumpTo(bentoTop);
          return;
        }
        if (
          contactTop - bentoEnd >= 80 &&
          yNow >= bentoEnd - 36 &&
          yNow < contactTop - 24
        ) {
          e.preventDefault();
          jumpTo(contactTop);
        }
        return;
      }

      if (e.deltaY < -8) {
        if (contactTop - bentoEnd >= 80 && yNow >= contactTop - 60) {
          e.preventDefault();
          jumpTo(bentoEnd);
          return;
        }
        if (bentoTop >= 80 && yNow > 20 && yNow <= bentoTop + 48) {
          e.preventDefault();
          jumpTo(0);
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? null;
      touchStartScrollY = window.scrollY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartY === null || jumping) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - endY;
      const startY = touchStartScrollY;
      touchStartY = null;

      const { bentoTop, bentoEnd, contactTop } = getMetrics();

      if (dy > 24) {
        if (bentoTop >= 80 && startY < bentoTop * 0.25) {
          jumpTo(bentoTop);
          return;
        }
        if (
          contactTop - bentoEnd >= 80 &&
          startY >= bentoEnd - 48 &&
          startY < contactTop - 24
        ) {
          jumpTo(contactTop);
        }
        return;
      }

      if (dy < -24) {
        if (contactTop - bentoEnd >= 80 && startY >= contactTop - 72) {
          jumpTo(bentoEnd);
          return;
        }
        if (bentoTop >= 80 && startY > 20 && startY <= bentoTop + 60) {
          jumpTo(0);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const yNow = window.scrollY;
      const { bentoTop, bentoEnd, contactTop } = getMetrics();

      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        if (bentoTop >= 80 && yNow < bentoTop * 0.25) {
          e.preventDefault();
          jumpTo(bentoTop);
          return;
        }
        if (
          e.key !== " " &&
          contactTop - bentoEnd >= 80 &&
          yNow >= bentoEnd - 36 &&
          yNow < contactTop - 24
        ) {
          e.preventDefault();
          jumpTo(contactTop);
        }
        return;
      }

      if (e.key === "ArrowUp" || e.key === "PageUp") {
        if (contactTop - bentoEnd >= 80 && yNow >= contactTop - 60) {
          e.preventDefault();
          jumpTo(bentoEnd);
          return;
        }
        if (bentoTop >= 80 && yNow > 20 && yNow <= bentoTop + 48) {
          e.preventDefault();
          jumpTo(0);
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
