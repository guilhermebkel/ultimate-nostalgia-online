import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("pebo", "pt-br");

const PeboPage = () => <PageLayout id="pebo" localeKey="pt-br" />;

export default PeboPage;
