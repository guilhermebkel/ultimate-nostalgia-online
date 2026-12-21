import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("articles", "pt-br");

const ArticlesPage = () => <PageLayout id="articles" localeKey="pt-br" />;

export default ArticlesPage;
