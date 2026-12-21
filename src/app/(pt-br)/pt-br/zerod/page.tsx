import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("zerod", "pt-br");

const ZerodPage = () => <PageLayout id="zerod" localeKey="pt-br" />;

export default ZerodPage;
