import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("tilo", "en");

const TiloPage = () => <PageLayout id="tilo" localeKey="en" />;

export default TiloPage;
