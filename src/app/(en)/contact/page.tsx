import { ContactLinks } from "@/components/ContactLinks";
import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("contact", "en");

const ContactPage = () => (
  <PageLayout id="contact" localeKey="en">
    <ContactLinks localeKey="en" />
  </PageLayout>
);

export default ContactPage;
