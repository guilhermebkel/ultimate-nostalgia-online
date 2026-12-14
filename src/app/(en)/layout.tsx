import type { ReactNode } from "react";
import "../globals.css";
import { HubLayout } from "@/components/HubLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export const metadata = MetadataUtil.buildPage({
  site: SiteDataUtil.SITE,
  page: PageDataUtil.getHomePage(),
  localeKey: "en",
  text: SiteDataUtil.getLocale("en"),
});
export const viewport = MetadataUtil.buildViewport();

const EnglishLayout = ({ children }: { children: ReactNode }) => {
  return <HubLayout localeKey="en">{children}</HubLayout>;
};

export default EnglishLayout;
