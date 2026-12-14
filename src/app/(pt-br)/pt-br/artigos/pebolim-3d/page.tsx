import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("3d-foosball", "pt-br");

const FoosballPage = () => <PageLayout id="3d-foosball" localeKey="pt-br" />;

export default FoosballPage;
