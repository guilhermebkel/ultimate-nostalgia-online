import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("games", "pt-br");

const GamesPage = () => <PageLayout id="games" localeKey="pt-br" />;

export default GamesPage;
