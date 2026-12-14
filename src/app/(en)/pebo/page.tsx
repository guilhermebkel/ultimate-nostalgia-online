import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("pebo", "en");

const PeboPage = () => <PageLayout id="pebo" localeKey="en" />;

export default PeboPage;
