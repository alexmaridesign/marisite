// Cases with a page of their own: the section a case belongs to and its name.
// The breadcrumbs and the back button by the menu read the same list.
type CasePage = { title: string; section: { href: string; label: string } };

export const casePages = {
  "/meren-coffee-app": { title: "Meren Coffee", section: { href: "/apps", label: "Приложения" } },
  "/mater-and-me": { title: "Mater And\u00a0Me", section: { href: "/illustrations", label: "Иллюстрации" } },
} as const satisfies Record<string, CasePage>;

export type CasePagePath = keyof typeof casePages;

export const isCasePage = (pathname: string): pathname is CasePagePath => Object.hasOwn(casePages, pathname);
