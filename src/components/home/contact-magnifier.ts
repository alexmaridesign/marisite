// The loupe in the contact title follows the mouse and magnifies the section under it:
// a scaled clone of the section is shown through the glass at the pointer.
export function setupContactMagnifier(contact: HTMLElement): () => void {
  const decoration = contact.querySelector(".contact-loupe");
  if (!decoration) return () => {};

  const mouseAvailable = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
  const zoom = 1.8;
  // The pointer sits at the centre of the glass, not at the handle.
  const centre = { x: 24 * 1.19, y: 22.7 * 1.19 };
  const buttons = Array.from(contact.querySelectorAll(".contact-button"));
  let cursor: HTMLElement | null = null;
  let copy: HTMLElement | null = null;
  let copiedButtons: Element[] = [];
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;

  const hide = () => {
    document.documentElement.classList.remove("is-contact-magnifying");
    contact.classList.remove("is-magnifying");
    cursor?.classList.remove("is-visible");
    pointer = null;
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const createCursor = () => {
    const clone = contact.cloneNode(true);
    const rim = decoration.cloneNode();
    if (!(clone instanceof HTMLElement) || !(rim instanceof Element)) return false;

    const element = document.createElement("div");
    element.className = "contact-cursor";
    element.setAttribute("aria-hidden", "true");
    element.inert = true;

    const view = document.createElement("div");
    view.className = "contact-cursor-view";
    clone.classList.remove("reveal", "is-visible", "is-magnifying");
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach((child) => child.removeAttribute("id"));
    clone.querySelectorAll("img").forEach((image) => {
      image.loading = "eager";
    });
    copiedButtons = Array.from(clone.querySelectorAll(".contact-button"));
    view.append(clone);

    rim.className = "contact-cursor-frame";
    element.append(view, rim);
    document.body.append(element);
    cursor = element;
    copy = clone;
    return true;
  };

  const render = () => {
    frame = 0;
    if (!pointer || !mouseAvailable.matches) return hide();
    const target = document.elementFromPoint(pointer.x, pointer.y);
    if (!target || !contact.contains(target)) return hide();
    if (!cursor || !copy) {
      if (!createCursor() || !cursor || !copy) return hide();
    }

    const rect = contact.getBoundingClientRect();
    const x = pointer.x - rect.left;
    const y = pointer.y - rect.top;
    copy.style.width = `${rect.width}px`;
    copy.style.height = `${rect.height}px`;
    copy.style.transform = `translate(${centre.x - x * zoom}px, ${centre.y - y * zoom}px) scale(${zoom})`;
    cursor.style.transform = `translate3d(${pointer.x - centre.x}px, ${pointer.y - centre.y}px, 0)`;
    buttons.forEach((button, index) => {
      copiedButtons[index]?.classList.toggle("is-hovered", button.contains(target));
    });
    contact.classList.add("is-magnifying");
    cursor.classList.add("is-visible");
    // Keep the sampling point aligned while the section's reveal is moving.
    if (contact.getAnimations().some((animation) => animation.playState === "running")) {
      frame = requestAnimationFrame(render);
    }
  };

  const schedule = () => {
    if (pointer && !frame) frame = requestAnimationFrame(render);
  };

  const track = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !mouseAvailable.matches) return hide();
    // Hide the native pointer before the next animation frame, including overlays.
    document.documentElement.classList.add("is-contact-magnifying");
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  };

  const abort = new AbortController();
  const { signal } = abort;
  contact.addEventListener("pointerenter", track, { signal });
  contact.addEventListener("pointermove", track, { signal });
  contact.addEventListener("pointerleave", hide, { signal });
  contact.addEventListener("pointercancel", hide, { signal });
  window.addEventListener("scroll", schedule, { passive: true, signal });
  window.addEventListener("resize", schedule, { signal });
  window.addEventListener("blur", hide, { signal });
  document.addEventListener("visibilitychange", hide, { signal });
  document.addEventListener("keydown", hide, { signal });
  mouseAvailable.addEventListener("change", hide, { signal });
  const resizeObserver = new ResizeObserver(schedule);
  resizeObserver.observe(contact);
  void document.fonts?.ready.then(() => {
    if (!signal.aborted) schedule();
  });

  return () => {
    abort.abort();
    resizeObserver.disconnect();
    hide();
    cursor?.remove();
  };
}
