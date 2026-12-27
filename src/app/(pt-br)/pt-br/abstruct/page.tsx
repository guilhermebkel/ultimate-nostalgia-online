import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("abstruct", "pt-br");

const AbstructPage = () => <PageLayout id="abstruct" localeKey="pt-br" />;

export default AbstructPage;
