"use client";

import { useEffect, useRef } from "react";
import { cancelUiMotion, playUiMotion } from "@/lib/ui-motion";

const HIDDEN_POSE = "translateY(-6px) scale(0.985)";

export function CasesMenu() {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const trigger = triggerRef.current;
    const popover = popoverRef.current;
    if (!root || !trigger || !popover) return;

    let serial = 0;
    const setOpen = async (isOpen: boolean, { returnFocus = false } = {}) => {
      const current = ++serial;
      trigger.setAttribute("aria-expanded", String(isOpen));
      if (returnFocus) trigger.focus({ preventScroll: true });
      if (isOpen) {
        const opacity = popover.hidden ? 0 : Number(getComputedStyle(popover).opacity);
        popover.classList.remove("is-closing");
        popover.inert = false;
        popover.hidden = false;
        playUiMotion(popover, [
          { opacity, transform: HIDDEN_POSE },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ]);
        return;
      }
      if (popover.hidden) return;
      popover.inert = true;
      const style = getComputedStyle(popover);
      popover.classList.add("is-closing");
      const animation = playUiMotion(
        popover,
        [
          { opacity: style.opacity, transform: style.transform },
          { opacity: 0, transform: HIDDEN_POSE },
        ],
        { duration: 160 },
      );
      await (animation?.finished.catch(() => {}) ?? Promise.resolve());
      if (current !== serial) return;
      popover.hidden = true;
      popover.classList.remove("is-closing");
    };

    const abort = new AbortController();
    const { signal } = abort;
    trigger.addEventListener("click", () => void setOpen(trigger.getAttribute("aria-expanded") !== "true"), { signal });
    document.addEventListener(
      "click",
      (event) => {
        if (!(event.target instanceof Node) || !root.contains(event.target)) void setOpen(false);
      },
      { signal },
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" && trigger.getAttribute("aria-expanded") === "true") {
          void setOpen(false, { returnFocus: true });
        }
      },
      { signal },
    );
    root.querySelectorAll(".screen-nav a").forEach((link) => {
      link.addEventListener("click", () => void setOpen(false), { signal });
    });

    return () => {
      serial += 1;
      abort.abort();
      cancelUiMotion(popover);
    };
  }, []);

  return (
    <div className="nav-menu" data-cases-menu="" ref={rootRef}>
      <nav className="screen-nav" aria-label="Основная навигация">
        <button
          className="cases-menu-trigger"
          type="button"
          aria-expanded="false"
          aria-controls="cases-popover"
          data-cases-menu-trigger=""
          ref={triggerRef}
        >
          Кейсы
        </button>
        <a href="#pricing">Цены</a>
        <a href="#process">Процесс работы</a>
        <a href="#contact">Контакты</a>
      </nav>

      <div className="cases-popover" id="cases-popover" data-cases-popover="" hidden ref={popoverRef}>
        <ul aria-label="Направления работ">
          <li>
            <a href="/cases">Все</a>
          </li>
          <li>
            <a href="/identity">Айдентика</a>
          </li>
          <li>
            <a href="/merch">Мерч</a>
          </li>
          <li>
            <a href="/illustrations">Иллюстрации</a>
          </li>
          <li>
            <a href="/social">Соцсети</a>
          </li>
        </ul>
      </div>
    </div>
  );
}
