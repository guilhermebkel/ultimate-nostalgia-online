import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("about", "en");

const AboutPage = () => <PageLayout id="about" localeKey="en" />;

export default AboutPage;
