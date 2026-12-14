import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("articles", "en");

const ArticlesPage = () => <PageLayout id="articles" localeKey="en" />;

export default ArticlesPage;
