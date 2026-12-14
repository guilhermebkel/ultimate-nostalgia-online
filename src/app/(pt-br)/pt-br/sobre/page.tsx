import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("about", "pt-br");

const AboutPage = () => <PageLayout id="about" localeKey="pt-br" />;

export default AboutPage;
