import type { ReactNode } from "react";
import "../globals.css";
import { HubLayout } from "@/components/HubLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export const metadata = MetadataUtil.buildPage({
  site: SiteDataUtil.SITE,
  page: PageDataUtil.getHomePage(),
  localeKey: "pt-br",
  text: SiteDataUtil.getLocale("pt-br"),
});
export const viewport = MetadataUtil.buildViewport();

const PortugueseLayout = ({ children }: { children: ReactNode }) => {
  return <HubLayout localeKey="pt-br">{children}</HubLayout>;
};

export default PortugueseLayout;
