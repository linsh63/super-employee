import { Markdown, type MarkdownComponent } from '@openai/apps-sdk-ui/components/Markdown';
import type { Element, Root } from 'hast';
import type { AiMessage } from '@/types/domain';

type Placement = { start: number; end: number; numbers: number[]; numbered: boolean; bold: boolean };
type AnswerPart = NonNullable<AiMessage['answerParts']>[number];

const ANALYSIS_HEADING = /^(?:#{1,6}\s*|\*\*)?(?:简要分析|分析|说明)(?:[:：]|\*\*|\n|$)/;
const EXPLANATION = /^(?:因此|所以|综上)(?:[，、：:\s]|$)/;

function inlineTarget(node: Element): Element | undefined {
  if (/^(p|h[1-6])$/.test(node.tagName)) return node;
  if (/^(ol|ul|li|blockquote)$/.test(node.tagName)) {
    const last = [...node.children].reverse().find((child) => child.type === 'element');
    const target = last?.type === 'element' ? inlineTarget(last) : undefined;
    if (target) return target;
    if (node.tagName === 'li') return node;
  }
}

function citationBlocks(children: Root['children'] | Element['children']): Element[] {
  return children.flatMap((node) => node.type !== 'element' ? [] : [
    node,
    ...(/^(ol|ul|li|blockquote)$/.test(node.tagName) ? citationBlocks(node.children) : []),
  ]);
}

function placeCitations(placements: Placement[]) {
  return (tree: Root) => {
    const numbered = placements.filter((part) => part.numbered);
    const items = numbered.map(({ start, end }) => tree.children.find((child) => (
      child.type === 'element' && child.tagName === 'p'
      && child.position?.start.offset === start && child.position?.end.offset === end
    )));
    const blocks = citationBlocks(tree.children).reverse();
    for (const { start, end, numbers, bold } of placements) {
      if (!numbers.length && !bold) continue;
      const block = blocks.find((child) => {
        const span = child.position;
        return span?.end.offset !== undefined
          && span.end.offset > start && span.end.offset <= end;
      });
      if (!block) continue;
      const badges: Element[] = numbers.map((number) => ({
        type: 'element', tagName: 'answer-cite', properties: { dataCitationNumber: number }, children: [],
      }));
      const target = inlineTarget(block);
      if (target) {
        if (bold) {
          target.children = [{ type: 'element', tagName: 'strong', properties: {}, children: target.children }];
        }
        target.children.push(...badges);
      } else if (badges.length) tree.children.splice(tree.children.indexOf(block) + 1, 0, {
        type: 'element', tagName: 'p', properties: {}, children: badges,
      });
    }
    // Preserve Markdown's own lists and other multi-block content. Only group adjacent paragraphs.
    if (!items.length || items.some((item) => !item)) return;
    const paragraphs = items as Element[];
    const start = tree.children.indexOf(paragraphs[0]);
    const end = tree.children.indexOf(paragraphs[paragraphs.length - 1]);
    const group = tree.children.slice(start, end + 1);
    if (group.some((node) => !paragraphs.includes(node as Element)
      && !(node.type === 'text' && !node.value.trim()))) return;
    tree.children.splice(start, group.length, {
      type: 'element',
      tagName: 'ol',
      properties: { className: ['list-decimal', 'space-y-2', 'pl-5'] },
      children: paragraphs.map((paragraph) => ({
        type: 'element', tagName: 'li', properties: {}, children: [paragraph],
      })),
    });
  };
}

export function CitedAnswer({ message, onInspect }: { message: AiMessage; onInspect: (id: string) => void }) {
  const citations = message.citations ?? [];
  const positions = new Map(citations.map((citation, index) => [citation.id, index + 1]));
  const originalParts: AnswerPart[] = message.answerParts ?? (message.numberedDraft
    ? message.content.split('\n\n').map((text) => ({ text, citationIds: [] }))
    : []);
  const matches = originalParts.map((part) => part.text).join('\n\n') === message.content;
  const parts = matches ? originalParts.filter((part) => part.role !== 'analysis') : originalParts;
  const content = matches ? parts.map((part) => part.text).join('\n\n') : message.content;
  const numbersFor = (part: AnswerPart) => {
    const seenSources = new Set<string>();
    const nums: number[] = [];
    for (const id of part.citationIds) {
      const number = positions.get(id);
      if (number === undefined) continue;
      const citation = citations[number - 1];
      const sourceKey = citation?.targetId || citation?.sourceTitle || id;
      if (seenSources.has(sourceKey)) continue;
      seenSources.add(sourceKey);
      nums.push(number);
    }
    return nums;
  };
  const Citation: MarkdownComponent = ({ node }) => {
    const props = node.properties as Element['properties'];
    const number = Number(props?.dataCitationNumber);
    const citation = citations[number - 1];
    if (!citation) return null;
    return (
      <button
        type="button"
        data-citation-link="true"
        onClick={() => onInspect(citation.id)}
        title={citation.sourceTitle}
        aria-label={`引用 ${number}，${citation.sourceTitle}`}
        style={{ color: 'var(--se-link-color)' }}
        className="ml-1 inline text-[13.5px] hover:underline cursor-pointer"
      >
        {citation.sourceTitle}
      </button>
    );
  };

  const boundary = parts.findIndex((part) => !part.text.trim()
    || (message.numberedDraft === undefined && !numbersFor(part).length)
    || ANALYSIS_HEADING.test(part.text) || EXPLANATION.test(part.text));
  const conclusionCount = boundary === -1 ? parts.length : boundary;
  const described = parts.some((part) => part.role !== undefined);
  const numberConclusions = matches && (message.numberedDraft
    ?? (!message.isPending && message.answerStatus === 'answered' && conclusionCount >= 2));
  let offset = 0;
  const placements = matches ? parts.map((part, index) => {
    const start = offset;
    const end = start + part.text.length;
    offset = end + 2;
    return {
      start: start + part.text.length - part.text.trimStart().length,
      end: start + part.text.trimEnd().length,
      numbers: part.role === 'conclusion' ? [] : numbersFor(part),
      numbered: described ? part.role === 'point' : numberConclusions && index < conclusionCount,
      bold: index === 0 && part.role === 'conclusion',
    };
  }) : [];
  // An unfinished native list marker is not body text. Let Markdown render its number once complete.
  if (message.isPending && message.numberedDraft && /^\s*\d{1,9}[.)]?\s*$/.test(message.content)) return null;
  return (
    <Markdown rehypePlugins={[[placeCitations, placements]]} components={{ 'answer-cite': Citation }}>
      {content}
    </Markdown>
  );
}
