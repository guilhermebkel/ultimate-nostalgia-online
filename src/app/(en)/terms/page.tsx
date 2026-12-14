import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("terms", "en");

const TermsPage = () => <PageLayout id="terms" localeKey="en" />;

export default TermsPage;
