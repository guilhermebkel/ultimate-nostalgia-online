import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("terms", "pt-br");

const TermsPage = () => <PageLayout id="terms" localeKey="pt-br" />;

export default TermsPage;
