import { ContactLinks } from "@/components/ContactLinks";
import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("contact", "pt-br");

const ContactPage = () => (
  <PageLayout id="contact" localeKey="pt-br">
    <ContactLinks localeKey="pt-br" />
  </PageLayout>
);

export default ContactPage;
