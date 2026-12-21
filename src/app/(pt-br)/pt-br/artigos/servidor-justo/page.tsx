import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("fair-server", "pt-br");

const FairServerPage = () => <PageLayout id="fair-server" localeKey="pt-br" />;

export default FairServerPage;
