import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("zerod-guide", "en");

const ZerodGuidePage = () => <PageLayout id="zerod-guide" localeKey="en" />;

export default ZerodGuidePage;
