"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollRevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const injectRevealClasses = () => {
      const main = document.querySelector("main");
      if (!main) return;

      const headers = main.querySelectorAll("h2, .section-title");
      headers.forEach((header) => {
        if (header.closest("button") || header.closest("a") || header.closest("header") || header.closest("nav")) return;
        if (!header.classList.contains("reveal-on-scroll")) {
          header.classList.add("reveal-on-scroll", "reveal-fade-up");
        }
      });

      const grids = main.querySelectorAll(".grid");
      grids.forEach((grid) => {
        if (grid.closest("header") || grid.closest("nav")) return;

        const children = Array.from(grid.children);

        if (children.length > 1) {
          children.forEach((child, idx) => {
            if (child.classList.contains("reveal-on-scroll")) return;

            child.classList.add("reveal-on-scroll", "reveal-fade-up");

            const delayVal = (idx % 4) * 100;
            if (delayVal > 0) {
              child.classList.add(`delay-${delayVal}`);
            }
          });
        }
      });

      const containers = main.querySelectorAll("main > div > section, main > section, .content-section");
      containers.forEach((section) => {
        if (!section.classList.contains("reveal-on-scroll") && !section.querySelector(".grid")) {
          section.classList.add("reveal-on-scroll", "reveal-fade-up");
        }
      });
    };

    injectRevealClasses();

    if (!window.IntersectionObserver) {
      const main = document.querySelector("main");
      if (main) {
        main.querySelectorAll(".reveal-on-scroll").forEach((el) => {
          el.classList.add("revealed");
        });
      }
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: "0px 0px -80px 0px",
      threshold: 0.05,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const observeElements = () => {
      const main = document.querySelector("main");
      if (!main) return;
      const elements = main.querySelectorAll(".reveal-on-scroll");
      elements.forEach((el) => {
        if (!el.classList.contains("revealed")) {
          observer.observe(el);
        }
      });
    };

    observeElements();

    const timer = setTimeout(() => {
      injectRevealClasses();
      observeElements();
    }, 150);

    let debounceTimer: NodeJS.Timeout | null = null;
    const mutationObserver = new MutationObserver(() => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        injectRevealClasses();
        observeElements();
      }, 150);
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      clearTimeout(timer);
      if (debounceTimer) clearTimeout(debounceTimer);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
