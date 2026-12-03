import type { AiMessage, AnswerStatus, EvidenceCitation } from '@/types/domain';

export interface HarnessAnswer {
  run_id: string;
  conversation_id: string;
  status: 'clarify' | 'conversational' | AnswerStatus;
  answer: string;
  citations: Array<{ id: string; source_id: string }>;
  timeline?: Array<{ time: string | null; time_source: 'source_text' | 'record_metadata' | null;
    fact: string; citation_ids: string[] }>;
  processing_steps?: Array<{ stage: string; status: string }>;
}

const steps: Record<string, string> = {
  request_classification: '判断工作范围',
  authorization_scope: '确认权限',
  query_contextualization: '续接问题',
  context_selection: '定位项目',
  intent_recognition: '理解问题',
  evidence_retrieval: '检索资料',
  supplemental_retrieval: '补充检索',
  change_assessment: '核对变更',
  answer_generation: '整理回答',
  citation_verification: '核对引用',
};

export function dateLabel(value: string | null) {
  if (!value) return '时间未注明';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Shanghai',
  }).format(new Date(value));
}

export function toMessage(result: Omit<HarnessAnswer, 'conversation_id'>, citations: EvidenceCitation[], elapsed: number): AiMessage {
  const visible = new Set(citations.map((citation) => citation.id));
  const timeline = result.timeline?.filter((event) => event.citation_ids.some((id) => visible.has(id)));
  const completed = result.processing_steps
    ?.filter((step) => step.status === 'completed' && steps[step.stage])
    .map((step) => steps[step.stage]);
  return {
    id: result.run_id,
    role: 'assistant',
    content: result.answer,
    createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }),
    answerStatus: result.status === 'clarify' ? 'needs_clarification'
      : result.status === 'conversational' ? undefined : result.status,
    citations,
    ...(completed?.length ? {
      workedDuration: `Worked for ${Math.max(1, Math.round(elapsed / 1000))}s`,
      thoughtSummary: completed.join(' → '),
    } : {}),
    ...(timeline?.some((event) => event.time) ? { timeline: {
      title: '时间线',
      events: timeline.map((event, index) => ({
        id: `${result.run_id}-${index}`,
        date: dateLabel(event.time),
        title: event.fact,
        subtitle: event.time_source === 'record_metadata' ? '记录时间' : undefined,
        citationId: event.citation_ids.find((id) => visible.has(id)),
      })),
    } } : {}),
  };
}
