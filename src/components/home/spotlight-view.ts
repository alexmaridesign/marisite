import type { CaseItem } from "@/data/cases";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// The text panel beside the glass lens: shows the pair the carousel is on.
export class SpotlightView {
  /** Index of the pair drawn now, -1 before the first render. */
  renderedIndex = -1;
  private readonly title: HTMLElement;
  private readonly copy: HTMLElement;
  private readonly company: HTMLElement;
  private readonly type: HTMLElement;
  private readonly count: HTMLElement;

  constructor(
    private readonly root: HTMLElement,
    private readonly items: readonly CaseItem[],
  ) {
    const part = (name: string) => {
      const element = root.querySelector<HTMLElement>(`[data-${name}]`);
      if (!element) throw new Error(`Spotlight part data-${name} is missing`);
      return element;
    };
    this.title = part("case-title");
    this.copy = part("case-copy");
    this.company = part("company-name");
    this.type = part("case-type");
    this.count = part("case-count");
  }

  render(index: number, { animate = true } = {}): void {
    if (index === this.renderedIndex) return;

    const item = this.items[index];
    if (!item) return;
    this.renderedIndex = index;
    this.title.textContent = item.title;
    this.title.classList.toggle("is-compact", item.title.length > 8);
    this.copy.textContent = item.copy;
    this.company.textContent = item.company;
    this.type.textContent = item.type;
    this.count.textContent = item.count;

    if (!animate || prefersReducedMotion()) return;

    this.root.classList.remove("is-switching");
    void this.root.offsetWidth;
    this.root.classList.add("is-switching");
  }
}
