import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("zerod-guide", "pt-br");

const ZerodGuidePage = () => <PageLayout id="zerod-guide" localeKey="pt-br" />;

export default ZerodGuidePage;
