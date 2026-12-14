import { PageLayout } from "@/components/PageLayout";
import { MetadataUtil } from "@/Utils/MetadataUtil";

export const metadata = MetadataUtil.buildContentPage("games", "en");

const GamesPage = () => <PageLayout id="games" localeKey="en" />;

export default GamesPage;
