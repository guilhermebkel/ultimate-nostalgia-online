import type { ContentBlock, ContentListBlock, ContentTextBlock } from "@/Protocols/ContentProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentInline } from "./ContentInline";

type ContentBlockViewProps = { block: ContentBlock; localeKey: LocaleKey };

const LIST_BLOCK_TYPES: ReadonlySet<ContentBlock["type"]> = new Set<ContentBlock["type"]>(["ul", "ol"]);

const TEXT_BLOCK_TYPE_TO_CLASS: Record<ContentTextBlock["type"], string> = {
  h2: "mt-10 mb-3 font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-[1.15] font-semibold text-ink first:mt-0",
  h3: "mt-8 mb-2 font-display text-[1.3rem] leading-[1.15] font-semibold text-ink",
  p: "mb-4",
};

const LIST_BLOCK_TYPE_TO_CLASS: Record<ContentListBlock["type"], string> = {
  ul: "mb-5 list-disc pl-[1.4em]",
  ol: "mb-5 list-decimal pl-[1.4em]",
};

const isListBlock = (block: ContentBlock): block is ContentListBlock => LIST_BLOCK_TYPES.has(block.type);

export const ContentBlockView = ({ block, localeKey }: ContentBlockViewProps) => {
  if (isListBlock(block)) {
    const List = block.type;
    return (
      <List className={LIST_BLOCK_TYPE_TO_CLASS[block.type]}>
        {block.items.map((item, index) => (
          <li key={index} className="my-1">
            <ContentInline segments={item} localeKey={localeKey} />
          </li>
        ))}
      </List>
    );
  }
  const Tag = block.type;
  return (
    <Tag className={TEXT_BLOCK_TYPE_TO_CLASS[block.type]}>
      <ContentInline segments={block.inline} localeKey={localeKey} />
    </Tag>
  );
};
