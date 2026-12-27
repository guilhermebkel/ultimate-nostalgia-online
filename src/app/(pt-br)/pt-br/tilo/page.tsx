import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("tilo", "pt-br");

const TiloPage = () => <PageLayout id="tilo" localeKey="pt-br" />;

export default TiloPage;
