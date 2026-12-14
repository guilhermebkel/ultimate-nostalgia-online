import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("privacy", "pt-br");

const PrivacyPage = () => <PageLayout id="privacy" localeKey="pt-br" />;

export default PrivacyPage;
