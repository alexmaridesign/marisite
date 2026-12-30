"use client";

import { useEffect, useState } from "react";
import { animate } from "motion";
import { createPortal } from "react-dom";
import { motionMs, motionSpring } from "@/lib/motion-tokens";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// "Site in development": a thin strip at the top of every page, and a top sheet (full width,
// about a third of the screen) that slides down once per visit over a blurred, dimmed page.
// Like a native iOS sheet it stays pinned to the top edge: dragged up it follows the finger,
// dragged down it stretches with growing resistance. On release it springs back, or, after a
// long drag or a flick up, flies off on a spring that keeps the finger's speed. It also folds by
// itself after a few seconds, with the cross, Esc or a click on the page.
// "Подробнее" in the strip brings it back.

const SEEN_KEY = "mari-dev-notice-seen";
const AUTO_DELAY = 600;
const AUTO_FOLD = 7000;
const DRAG_CLOSE_SHARE = 0.25; // of the sheet height
const FLICK_SPEED = 0.5; // px per ms, upwards

const readSeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
};
const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* private mode: show again next page */
  }
};

// iOS-style rubber band: the further the pull, the less the sheet gives.
const rubber = (distance: number, limit = 160) => limit * (1 - 1 / ((distance * 0.55) / limit + 1));

type Hosts = { strip: HTMLElement; notice: HTMLElement };
type Drag = { id: number; startY: number; lastY: number; lastT: number; speed: number };
// Past this pause before release the finger is treated as stopped.
const STILL_MS = 80;

export function DevNotice() {
  const [hosts, setHosts] = useState<Hosts | null>(null);

  // The strip is the first child of body and the sheet with its backdrop come last, as before.
  // They are created here and filled through portals, so the page markup stays as it was.
  useEffect(() => {
    const strip = document.createElement("div");
    strip.className = "dev-strip";
    const backdrop = document.createElement("div");
    backdrop.className = "dev-notice-backdrop";
    backdrop.hidden = true;
    const notice = document.createElement("aside");
    notice.className = "dev-notice";
    notice.id = "dev-notice";
    notice.hidden = true;
    notice.setAttribute("aria-label", "Сайт в разработке");
    document.body.prepend(strip);
    document.body.append(backdrop, notice);

    const more = () => strip.querySelector<HTMLButtonElement>(".dev-strip-more");
    let foldTimer = 0;
    let openFrame = 0;
    let cleanupTimer = 0;
    let startTimer = 0;
    let drag: Drag | null = null;
    // Where the finger has moved the sheet: up is negative, down is the pull before the rubber band.
    let position = 0;
    let settle: { stop(): void } | null = null;
    let leaving = false;

    const place = (dy: number) => {
      position = dy;
      notice.style.setProperty("--dev-drag", `${Math.min(0, dy)}px`);
      notice.style.setProperty("--dev-stretch", `${dy > 0 ? rubber(dy) : 0}px`);
    };
    const stopSettle = () => {
      settle?.stop();
      settle = null;
      leaving = false;
    };

    const setOpen = (open: boolean) => {
      notice.classList.toggle("is-open", open);
      backdrop.classList.toggle("is-open", open);
      document.documentElement.classList.toggle("dev-notice-open", open);
      more()?.setAttribute("aria-expanded", String(open));
    };

    const foldNotice = () => {
      if (notice.hidden) return;
      stopSettle();
      drag = null;
      position = 0;
      clearTimeout(foldTimer);
      cancelAnimationFrame(openFrame);
      openFrame = 0;
      notice.style.removeProperty("--dev-drag");
      notice.style.removeProperty("--dev-stretch");
      notice.classList.remove("is-dragging");
      setOpen(false);
      const finish = () => {
        if (notice.classList.contains("is-open")) return;
        notice.hidden = true;
        backdrop.hidden = true;
        // Never leave the page locked behind a folded sheet.
        document.documentElement.classList.remove("dev-notice-open");
      };
      clearTimeout(cleanupTimer);
      if (prefersReducedMotion()) finish();
      // The slide is --motion-sheet; hide the sheet just after it ends.
      else cleanupTimer = window.setTimeout(finish, motionMs("--motion-sheet", 500) + 20);
    };

    const openNotice = ({ auto = false } = {}) => {
      stopSettle();
      clearTimeout(foldTimer);
      notice.hidden = false;
      backdrop.hidden = false;
      if (auto) foldTimer = window.setTimeout(foldNotice, AUTO_FOLD);
      // Two frames, so the slide starts from the folded position. A fold before then cancels it,
      // otherwise a late frame (a background tab) would reopen it and keep the page locked.
      cancelAnimationFrame(openFrame);
      openFrame = requestAnimationFrame(() => {
        openFrame = requestAnimationFrame(() => {
          openFrame = 0;
          setOpen(true);
        });
      });
    };

    const onStripClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(".dev-strip-more")) return;
      if (notice.classList.contains("is-open")) foldNotice();
      else openNotice();
    };
    const onNoticeClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(".dev-notice-close")) return;
      foldNotice();
      more()?.focus({ preventScroll: true });
    };
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && notice.classList.contains("is-open") && !document.querySelector("dialog[open]"))
        foldNotice();
    };

    // Drag: up moves the sheet 1:1; down never detaches it from the top, it stretches instead.
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target instanceof Element && event.target.closest("button, a"))) return;
      // A sheet flying off has already let the page go; it is not caught again.
      if (leaving) return;
      clearTimeout(foldTimer);
      // Catch the sheet where a spring left it, so it does not jump under the finger.
      stopSettle();
      drag = {
        id: event.pointerId,
        startY: event.clientY - position,
        lastY: event.clientY,
        lastT: event.timeStamp,
        speed: 0,
      };
      try {
        notice.setPointerCapture(event.pointerId);
      } catch {
        /* pointer already gone */
      }
      notice.classList.add("is-dragging");
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      // Back over the page with nothing pressed: the release happened outside the window.
      if (event.buttons === 0) {
        releaseDrag(event.timeStamp);
        return;
      }
      place(event.clientY - drag.startY);
      const dt = Math.max(1, event.timeStamp - drag.lastT);
      drag.speed = (drag.lastY - event.clientY) / dt;
      drag.lastY = event.clientY;
      drag.lastT = event.timeStamp;
      // Fully past the edge there is nothing left to hold, and the release may never come.
      if (-position >= notice.offsetHeight) releaseDrag(event.timeStamp);
    };
    const endDrag = (event: PointerEvent) => {
      if (event.pointerId === drag?.id) releaseDrag(event.timeStamp);
    };
    const onWindowBlur = (event: FocusEvent) => releaseDrag(event.timeStamp);
    // Judged by the last move: a cancelled or lost pointer carries no usable coordinates.
    const releaseDrag = (time: number) => {
      if (!drag) return;
      const dy = drag.lastY - drag.startY;
      const speed = time - drag.lastT > STILL_MS ? 0 : drag.speed;
      const flick = speed > FLICK_SPEED && dy < -10;
      drag = null;
      const closing = flick || -dy > notice.offsetHeight * DRAG_CLOSE_SHARE;
      if (prefersReducedMotion()) {
        notice.classList.remove("is-dragging");
        if (closing) foldNotice();
        else {
          position = 0;
          notice.style.removeProperty("--dev-drag");
          notice.style.removeProperty("--dev-stretch");
        }
        return;
      }
      // The sheet stays in .is-dragging (no CSS transition) while the spring moves it.
      if (closing) backdrop.classList.remove("is-open");
      leaving = closing;
      const spring = motionSpring("sheet", { ms: 450, bounce: 0.18 });
      settle = animate(dy, closing ? -(notice.offsetHeight + 40) : 0, {
        type: "spring",
        visualDuration: spring.visualDuration,
        bounce: closing ? 0 : spring.bounce,
        // px per second, downwards positive like dy.
        velocity: -speed * 1000,
        onUpdate: place,
        onComplete: () => {
          settle = null;
          leaving = false;
          notice.classList.remove("is-dragging");
          if (closing) {
            foldNotice();
            return;
          }
          position = 0;
          notice.style.removeProperty("--dev-drag");
          notice.style.removeProperty("--dev-stretch");
        },
      });
    };

    strip.addEventListener("click", onStripClick);
    notice.addEventListener("click", onNoticeClick);
    backdrop.addEventListener("click", foldNotice);
    document.addEventListener("keydown", onKeydown);
    notice.addEventListener("pointerdown", onPointerDown);
    notice.addEventListener("lostpointercapture", endDrag);
    // On window: a release outside the sheet, or outside the browser, must still end the drag.
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    window.addEventListener("blur", onWindowBlur);

    // Once per visit, and not over a case opened from a section page or an open dialog.
    if (!readSeen() && !document.documentElement.classList.contains("case-from-section")) {
      startTimer = window.setTimeout(() => {
        if (document.querySelector("dialog[open]")) return;
        markSeen();
        openNotice({ auto: true });
      }, AUTO_DELAY);
    }

    // The portal targets exist only after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHosts({ strip, notice });

    return () => {
      stopSettle();
      clearTimeout(foldTimer);
      clearTimeout(cleanupTimer);
      clearTimeout(startTimer);
      cancelAnimationFrame(openFrame);
      document.removeEventListener("keydown", onKeydown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("blur", onWindowBlur);
      document.documentElement.classList.remove("dev-notice-open");
      setHosts(null);
      strip.remove();
      backdrop.remove();
      notice.remove();
    };
  }, []);

  if (!hosts) return null;

  return (
    <>
      {createPortal(
        <>
          <span className="dev-strip-dot" aria-hidden="true"></span>
          <span className="dev-strip-text">
            Сайт в&nbsp;разработке<span className="dev-strip-note"> — часть разделов ещё наполняется</span>
          </span>
          <button className="dev-strip-more" type="button" aria-expanded="false" aria-controls="dev-notice">
            Подробнее
          </button>
        </>,
        hosts.strip,
      )}
      {createPortal(
        <>
          <div className="dev-notice-body">
            <img
              className="dev-notice-art"
              src="/assets/dev-tools.webp"
              alt=""
              width="640"
              height="640"
              decoding="async"
              draggable="false"
            />
            <div className="dev-notice-text">
              <p className="dev-notice-title">Сайт в&nbsp;разработке</p>
              <p className="dev-notice-caption">
                Часть кейсов и&nbsp;разделов ещё наполняется&nbsp;— загляните чуть позже.
              </p>
            </div>
          </div>
          <button className="dev-notice-close" type="button" aria-label="Свернуть">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
          <span className="dev-notice-grabber" aria-hidden="true"></span>
        </>,
        hosts.notice,
      )}
    </>
  );
}
