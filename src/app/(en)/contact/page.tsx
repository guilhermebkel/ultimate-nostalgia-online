import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("contact", "en");

const ContactPage = () => <PageLayout id="contact" localeKey="en" />;

export default ContactPage;
