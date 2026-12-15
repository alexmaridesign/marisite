// The main page's carousel (OrbitalPicker) and the case reader drive each other, the way
// script.js did through shared globals. Each side registers its handle on mount and
// unregisters on unmount; the other side reads it at the moment of use.
export type CarouselHandle = {
  /** Index of the pair shown in the carousel right now (renderedPairIndex), -1 before the first render. */
  renderedIndex(): number;
  select(index: number, options?: { immediate?: boolean }): void;
  isAutoPausedByUser(): boolean;
  setAutoPausedByUser(paused: boolean): void;
  pauseAutoByUser(): void;
  /** Stop drawing frames while the reader covers the page. */
  suspendRendering(): void;
  /** Resume drawing after the reader closes. */
  wake(): void;
};

export type CaseDialogHandle = {
  open(opener: HTMLElement | null, options?: { index?: number; fromHistory?: boolean }): void;
  isOpen(): boolean;
};

let carousel: CarouselHandle | null = null;
let dialog: CaseDialogHandle | null = null;

export const caseBridge = {
  carousel: () => carousel,
  dialog: () => dialog,
  registerCarousel(handle: CarouselHandle): () => void {
    carousel = handle;
    return () => {
      if (carousel === handle) carousel = null;
    };
  },
  registerDialog(handle: CaseDialogHandle): () => void {
    dialog = handle;
    return () => {
      if (dialog === handle) dialog = null;
    };
  },
};
