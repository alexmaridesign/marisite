import { BriefDialog } from "@/components/brief/BriefDialog";
import { CaseContact } from "@/components/case-contact/CaseContact";
import { MerenCase } from "@/components/meren-case/MerenCase";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { nauryz } from "@/lib/font-nauryz";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Приложение Meren Coffee — Мари",
  description: "Кейс Мари: дизайн приложения кофейни Meren Coffee — меню, заказ с собой, личный кабинет и маскот.",
  path: "/meren-coffee-app",
});

export default function Page() {
  return (
    <div className={`site subpage meren-site ${nauryz.variable}`}>
      <SubpageHeader wide back={{ href: "/apps", label: "Приложения" }} />
      <main>
        <MerenCase />
        <CaseContact />
      </main>
      <SiteFooter />
      <BriefDialog />
    </div>
  );
}
