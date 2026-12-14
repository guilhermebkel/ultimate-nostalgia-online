import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("3d-foosball", "en");

const FoosballPage = () => <PageLayout id="3d-foosball" localeKey="en" />;

export default FoosballPage;
