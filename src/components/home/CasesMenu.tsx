"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";

const SECTIONS = [
  { href: "/cases", label: "Все" },
  { href: "/identity", label: "Айдентика" },
  { href: "/merch", label: "Мерч" },
  { href: "/illustrations", label: "Иллюстрации" },
  { href: "/social", label: "Соцсети" },
];

// Same values as the --motion-ui / --motion-fast tokens and --motion-ease in theme.css.
const EASE = [0.22, 1, 0.36, 1] as const;
const HIDDEN = { opacity: 0, y: -6, scale: 0.985 };
const SHOWN = { opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: EASE } };
const LEAVING = { ...HIDDEN, transition: { duration: 0.16, ease: EASE } };

export function CasesMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const abort = new AbortController();
    const { signal } = abort;
    document.addEventListener(
      "click",
      (event) => {
        if (!(event.target instanceof Node) || !rootRef.current?.contains(event.target)) setOpen(false);
      },
      { signal },
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      },
      { signal },
    );
    return () => abort.abort();
  }, [open]);

  const close = () => setOpen(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="nav-menu" data-cases-menu="" ref={rootRef}>
        <nav className="screen-nav" aria-label="Основная навигация">
          <button
            className="cases-menu-trigger"
            type="button"
            aria-expanded={open}
            aria-controls="cases-popover"
            data-cases-menu-trigger=""
            ref={triggerRef}
            onClick={() => setOpen((value) => !value)}
          >
            Кейсы
          </button>
          <a href="#pricing" onClick={close}>
            Цены
          </a>
          <a href="#process" onClick={close}>
            Процесс работы
          </a>
          <a href="#contact" onClick={close}>
            Контакты
          </a>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              className="cases-popover"
              id="cases-popover"
              data-cases-popover=""
              initial={HIDDEN}
              animate={SHOWN}
              exit={{ ...LEAVING, pointerEvents: "none" }}
            >
              <ul aria-label="Направления работ">
                {SECTIONS.map((section) => (
                  <li key={section.href}>
                    <a href={section.href} onClick={close}>
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
