import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("contact", "pt-br");

const ContactPage = () => <PageLayout id="contact" localeKey="pt-br" />;

export default ContactPage;
