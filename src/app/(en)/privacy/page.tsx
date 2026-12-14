import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("privacy", "en");

const PrivacyPage = () => <PageLayout id="privacy" localeKey="en" />;

export default PrivacyPage;
