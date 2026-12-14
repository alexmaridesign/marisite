import type { CaseItem } from "@/data/cases";

export type OrbitDecoration = { id: string; image: string; offset: number };

function withImage(node: HTMLElement, src: string): HTMLElement {
  const image = document.createElement("img");
  image.src = src;
  image.alt = "";
  node.append(image);
  return node;
}

export function createCompanyNode(item: CaseItem, index: number): HTMLElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `orbit-node company-node${item.companyArtwork ? " company-node--artwork" : ""}`;
  button.dataset.index = String(index);
  button.setAttribute("aria-label", `Компания ${item.company}`);
  return withImage(button, item.companyImage);
}

export function createCompanyLensNode(item: CaseItem, index: number): HTMLElement {
  const node = document.createElement("div");
  node.className = `orbit-node company-node lens-node${item.companyArtwork ? " company-node--artwork" : ""}`;
  node.dataset.index = String(index);
  return withImage(node, item.companyImage);
}

export function createCaseNode(item: CaseItem, index: number): HTMLElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "orbit-node case-node";
  button.dataset.index = String(index);
  button.setAttribute("aria-label", `Кейс ${item.title}`);
  button.hidden = !item.caseImage;
  return item.caseImage ? withImage(button, item.caseImage) : button;
}

export function createCaseLensNode(item: CaseItem, index: number): HTMLElement {
  const node = document.createElement("div");
  node.className = "orbit-node case-node lens-node";
  node.dataset.index = String(index);
  node.hidden = !item.caseImage;
  return item.caseImage ? withImage(node, item.caseImage) : node;
}

export function createOrbitDecorationNode(decoration: OrbitDecoration, { lens = false } = {}): HTMLElement {
  const node = document.createElement("div");
  node.className = `orbit-decoration${lens ? " lens-node" : ""}`;
  node.dataset.decoration = decoration.id;
  node.setAttribute("aria-hidden", "true");
  return withImage(node, decoration.image);
}
