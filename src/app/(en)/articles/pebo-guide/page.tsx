import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("pebo-guide", "en");

const FoosballPage = () => <PageLayout id="pebo-guide" localeKey="en" />;

export default FoosballPage;
