import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("zerod", "en");

const ZerodPage = () => <PageLayout id="zerod" localeKey="en" />;

export default ZerodPage;
