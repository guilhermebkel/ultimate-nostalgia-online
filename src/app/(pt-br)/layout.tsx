import type { ReactNode } from "react";
import "../globals.css";
import { HubLayout } from "@/components/HubLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export const metadata = MetadataUtil.buildPage(SiteDataUtil.SITE, SiteDataUtil.getLocale("pt-br"));
export const viewport = MetadataUtil.buildViewport();

const PortugueseLayout = ({ children }: { children: ReactNode }) => {
  return <HubLayout localeKey="pt-br">{children}</HubLayout>;
};

export default PortugueseLayout;
