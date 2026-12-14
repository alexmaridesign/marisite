import { prefersReducedMotion } from "@/lib/reduced-motion";

type Fold = { finish: () => void };
type FoldPart = { service: HTMLDetailsElement; from: number; to: number };

function copyContent(from: Element | null, to: Element): void {
  to.replaceChildren(...Array.from(from?.childNodes ?? [], (node) => node.cloneNode(true)));
}

// Services. Wide screens: the list selects a service and the card shows it ("split").
// Narrow screens: every service is a card in an accordion.
// Without this script the same <details> stay a plain accordion.
export function setupPricing(pricing: HTMLElement): () => void {
  const pricingList = pricing.querySelector<HTMLElement>(".pricing-list");
  const services = Array.from(pricing.querySelectorAll<HTMLDetailsElement>(".pricing-service"));
  const card = pricing.querySelector<HTMLElement>("[data-pricing-card]");
  const cardBody = pricing.querySelector<HTMLElement>("[data-pricing-card-body]");
  const field = (name: string) => pricing.querySelector<HTMLElement>(`[data-pricing-card-${name}]`);
  const cta = field("cta");
  const ghost = field("ghost");
  const name = field("name");
  const caption = field("caption");
  const text = field("text");
  const price = field("price");
  if (
    !pricingList ||
    !card ||
    !cardBody ||
    !cta ||
    !ghost ||
    !name ||
    !caption ||
    !text ||
    !price ||
    !services.length
  ) {
    return () => {};
  }
  const cardParts = [ghost, name, caption, text, price];

  const abort = new AbortController();
  const { signal } = abort;
  const splitQuery = window.matchMedia("(min-width: 901px)");
  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  let pinned = false;
  let activeIndex = -1;
  let cardOut: Promise<void> | null = null;
  let cardDirection = 1;
  let fold: Fold | null = null;
  let foldTimer = 0;

  const isSplit = () => splitQuery.matches;

  const moveMarker = () => {
    const row = services[activeIndex];
    if (!row) return;
    pricingList.style.setProperty("--pricing-marker-y", row.offsetTop + "px");
    pricingList.style.setProperty("--pricing-marker-h", row.offsetHeight + "px");
  };

  const fillCard = () => {
    const service = services[activeIndex];
    if (!service) return;
    ghost.textContent = String(activeIndex + 1).padStart(2, "0");
    copyContent(service.querySelector(".pricing-name"), name);
    copyContent(service.querySelector(".pricing-caption"), caption);
    copyContent(service.querySelector(".pricing-details p"), text);
    copyContent(service.querySelector(".pricing-price"), price);
    cta.dataset.briefService = service.dataset.briefService || "";
  };

  // Old text fades out, the new one fades in part by part; the button is not part of it and
  // stays put. A switch during the fade-out only changes what comes in, so nothing flickers.
  const swapCard = () => {
    if (cardOut) return;
    const shift = prefersReducedMotion() ? 0 : 8;
    const outs = cardParts.map((part) => {
      // Start from wherever an unfinished fade-in left the part.
      const style = getComputedStyle(part);
      const from = { opacity: style.opacity, transform: style.transform };
      part.getAnimations().forEach((animation) => animation.cancel());
      return part.animate([from, { opacity: 0, transform: `translateY(${-cardDirection * shift * 0.5}px)` }], {
        duration: 140,
        easing: "cubic-bezier(0.4, 0, 1, 1)",
        fill: "forwards",
      });
    });
    cardOut = Promise.all(outs.map((animation) => animation.finished))
      .then(() => {
        fillCard();
        outs.forEach((animation) => animation.cancel());
        cardParts.forEach((part, order) => {
          part.animate(
            [
              { opacity: 0, transform: `translateY(${cardDirection * shift}px)` },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 380, delay: order * 45, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
          );
        });
      })
      .catch(fillCard)
      .finally(() => {
        cardOut = null;
      });
  };

  const selectService = (index: number, animate = true) => {
    const service = services[index];
    if (!service || index === activeIndex) return;
    cardDirection = index > activeIndex ? 1 : -1;
    activeIndex = index;
    services.forEach((item, itemIndex) => item.classList.toggle("is-active", itemIndex === index));
    moveMarker();
    // The button follows the selection at once, even while the text is still fading.
    cta.dataset.briefService = service.dataset.briefService || "";

    if (animate && typeof cardBody.animate === "function") swapCard();
    else fillCard();
  };

  // Accordion (narrow screens): one service open at a time; opening another folds the open one.
  // The layout changes once, up front, and the move is drawn with transform and clip-path only
  // (FLIP): animating height re-laid out and repainted the whole page every frame on iPhone.
  // Until the fold ends, a closing card keeps its content and a negative margin pulls the rest
  // up to the final layout; the panel keeps its old height the same way when it shrinks.
  const followers: Element[] = [];
  for (let next = pricing.nextElementSibling; next; next = next.nextElementSibling) followers.push(next);

  const toggleService = (index: number) => {
    fold?.finish();
    const target = services[index];
    if (!target) return;
    const opening = !target.classList.contains("is-open");
    const closing = services.filter(
      (service) => service.classList.contains("is-open") && (opening || service === target),
    );
    const movers: Element[] = [...services, ...followers];
    const before = new Map(movers.map((element) => [element, element.getBoundingClientRect()]));
    const panelBefore = pricing.offsetHeight;

    const folds: FoldPart[] = closing.map((service) => {
      const full = service.offsetHeight;
      service.open = false;
      const collapsed = service.offsetHeight;
      service.open = true;
      service.classList.remove("is-open");
      service.style.marginBottom = `${collapsed - full}px`;
      return { service, from: 0, to: full - collapsed };
    });
    if (opening) {
      const collapsed = target.offsetHeight;
      target.open = true;
      target.classList.add("is-open");
      folds.push({ service: target, from: target.offsetHeight - collapsed, to: 0 });
    }

    const shrink = panelBefore - pricing.offsetHeight;
    if (shrink > 0) {
      pricing.style.paddingBottom = `${parseFloat(getComputedStyle(pricing).paddingBottom) + shrink}px`;
      pricing.style.marginBottom = `${-shrink}px`;
    }

    let animations: Animation[] = [];
    const finish = () => {
      if (fold !== current) return;
      fold = null;
      clearTimeout(foldTimer);
      animations.forEach((animation) => animation.cancel());
      closing.forEach((service) => {
        service.style.removeProperty("margin-bottom");
        service.open = false;
      });
      pricing.style.removeProperty("padding-bottom");
      pricing.style.removeProperty("margin-bottom");
    };
    const current: Fold = { finish };
    fold = current;
    if (prefersReducedMotion() || !pricing.animate) {
      finish();
      return;
    }

    const token = (property: string) => getComputedStyle(document.documentElement).getPropertyValue(property).trim();
    // The CSS minifier may turn 620ms into .62s.
    const foldTime = token("--motion-fold");
    const foldMs = foldTime.endsWith("ms") ? parseFloat(foldTime) : parseFloat(foldTime) * 1000;
    const timing = { duration: foldMs || 620, easing: token("--motion-sheet-ease") || "ease-out" };
    const onScreen = (a: DOMRect, b: DOMRect) =>
      Math.min(a.top, b.top) < innerHeight && Math.max(a.bottom, b.bottom) > 0;
    const clip = (bottom: number, radius: string) => `inset(0 0 ${bottom}px 0 round ${radius})`;
    const cardRadius = getComputedStyle(target).borderTopLeftRadius;
    const panelRadius = getComputedStyle(pricing).borderBottomLeftRadius;
    const panelRect = pricing.getBoundingClientRect();
    const panelHidden = Math.max(shrink, 0);
    const panelGrow = Math.max(pricing.offsetHeight - panelHidden - panelBefore, 0);

    animations = [
      ...movers.flatMap((element) => {
        const from = before.get(element);
        if (!from) return [];
        const to = element.getBoundingClientRect();
        const dy = from.top - to.top;
        if (Math.abs(dy) < 0.5 || !onScreen(from, to)) return [];
        return [element.animate({ transform: [`translateY(${dy}px)`, "translateY(0)"] }, timing)];
      }),
      ...folds.map(({ service, from, to }) =>
        service.animate({ clipPath: [clip(from, cardRadius), clip(to, cardRadius)] }, timing),
      ),
      // The text follows the clip: it surfaces a beat after the card starts to open and fades
      // out early when it folds, so nothing is cut mid-line at the edge.
      ...folds.flatMap(({ service, to }) =>
        Array.from(service.querySelectorAll(".pricing-caption, .pricing-details"), (part) =>
          to === 0
            ? part.animate(
                { opacity: [0, 1], transform: ["translateY(-8px)", "translateY(0)"] },
                { ...timing, delay: 90, duration: timing.duration - 90, fill: "backwards" },
              )
            : part.animate(
                { opacity: [1, 0] },
                { duration: timing.duration * 0.45, easing: "ease-out", fill: "forwards" },
              ),
        ),
      ),
      ...(panelRect.bottom - Math.max(panelGrow, panelHidden) < innerHeight && (panelGrow || panelHidden)
        ? [pricing.animate({ clipPath: [clip(panelGrow, panelRadius), clip(panelHidden, panelRadius)] }, timing)]
        : []),
    ];
    if (!animations.length) {
      finish();
      return;
    }
    Promise.all(animations.map((animation) => animation.finished)).then(finish, () => {});
    // A fold must never stay half-open, even if an animation is paused and never reports its end.
    foldTimer = window.setTimeout(finish, timing.duration + 250);
  };

  const syncMode = () => {
    const split = isSplit();
    pricing.classList.toggle("is-split", split);
    pricing.classList.toggle("is-accordion", !split);
    card.hidden = !split;
    fold?.finish();
    // In split mode the text lives in the side card; the accordion starts with the first service open.
    services.forEach((service, index) => {
      const open = !split && index === 0;
      service.open = open;
      service.classList.toggle("is-open", open);
    });
    if (split) {
      if (activeIndex < 0) selectService(0, false);
      moveMarker();
    }
  };

  splitQuery.addEventListener("change", syncMode, { signal });
  const markerObserver = "ResizeObserver" in window ? new ResizeObserver(moveMarker) : null;
  markerObserver?.observe(pricingList);
  void document.fonts?.ready.then(() => {
    if (!signal.aborted) moveMarker();
  });

  services.forEach((details, index) => {
    const summary = details.querySelector("summary");
    if (!summary) return;

    // Hover previews a service until a click pins one; then the card holds it while the
    // pointer travels to its button. Clicking the pinned row again lets hover drive it again.
    summary.addEventListener(
      "pointerenter",
      () => {
        if (isSplit() && hoverQuery.matches && !pinned) selectService(index);
      },
      { signal },
    );
    summary.addEventListener(
      "focus",
      () => {
        if (isSplit() && !pinned) selectService(index);
      },
      { signal },
    );
    // The script owns open/closed in both modes, so a click never toggles the details.
    summary.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        if (!isSplit()) {
          toggleService(index);
          return;
        }
        pinned = !(pinned && index === activeIndex);
        selectService(index);
        pricing.classList.toggle("is-pinned", pinned);
        services.forEach((item) => item.querySelector("summary")?.setAttribute("aria-pressed", "false"));
        summary.setAttribute("aria-pressed", String(pinned));
      },
      { signal },
    );
  });

  syncMode();

  return () => {
    abort.abort();
    markerObserver?.disconnect();
    fold?.finish();
    clearTimeout(foldTimer);
  };
}
