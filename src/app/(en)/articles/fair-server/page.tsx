import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("fair-server", "en");

const FairServerPage = () => <PageLayout id="fair-server" localeKey="en" />;

export default FairServerPage;
