import type { ContentBlock } from "@/Protocols/ContentProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentBlockView } from "./ContentBlockView";

type ContentBlocksProps = { blocks: ContentBlock[]; localeKey: LocaleKey };

export const ContentBlocks = ({ blocks, localeKey }: ContentBlocksProps) => (
  <>
    {blocks.map((block, index) => (
      <ContentBlockView key={index} block={block} localeKey={localeKey} />
    ))}
  </>
);
