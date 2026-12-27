import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("abstruct", "en");

const AbstructPage = () => <PageLayout id="abstruct" localeKey="en" />;

export default AbstructPage;
