import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("pebo-guide", "pt-br");

const FoosballPage = () => <PageLayout id="pebo-guide" localeKey="pt-br" />;

export default FoosballPage;
