import type { AiMessage, AnswerPartRole, AnswerStatus, ChatProgress, EvidenceCitation } from '@/types/domain';

export interface HarnessAnswer {
  run_id: string;
  conversation_id: string;
  status: 'clarify' | 'conversational' | AnswerStatus;
  answer: string;
  summary?: string;
  citations: Array<{
    id: string; source_id: string; snippet?: string;
    display?: { title: string; kind: 'group_chat' | 'document' | 'meeting'; project_name: string | null } | null;
  }>;
  answer_parts?: Array<{ text: string; citation_ids: string[]; presentation_role?: AnswerPartRole }>;
  timeline?: Array<{ time: string | null; time_source: 'source_text' | 'record_metadata' | null;
    fact: string; citation_ids: string[] }>;
  processing_steps?: ChatProgress[];
}

const steps: Record<string, string> = {
  request_classification: '判断工作范围',
  authorization_scope: '确认权限',
  query_contextualization: '续接问题',
  context_selection: '定位项目',
  intent_recognition: '理解问题',
  evidence_retrieval: '检索资料',
  reading_sources: '读取资料',
  supplemental_retrieval: '补充检索',
  change_assessment: '核对变更',
  answer_generation: '整理回答',
  summarizing: '提炼结论',
  citation_verification: '核对引用',
  'tool:list_authorized_projects': '查看授权项目',
  'tool:locate_relevant_projects': '定位项目',
  'tool:search_knowledge': '检索资料',
  'tool:lookup_entity_memory': '查询语义记忆',
  'tool:read_source_section': '精读原文',
  'tool:list_stale_docs': '检查待更新文档',
  'tool:propose_doc_revision': '起草文档修订',
};

const hiddenStages = new Set([
  'tool:load_skill',
  'tool:ask_clarification',
  'tool:reply_conversational',
  'tool:report_insufficient_evidence',
  'tool:report_pending_confirmation',
  'grounding_guard',
]);

const evidenceToolStages = new Set([
  'tool:search_knowledge',
]);

export function isVisibleProgressStep(step: ChatProgress) {
  if (step.status === 'skipped' || hiddenStages.has(step.stage)) return false;
  return Boolean(steps[step.stage] || step.stage.startsWith('tool:'));
}

export function progressLabel(step: ChatProgress) {
  const label = steps[step.stage] ?? (step.tool_name ? `调用工具 ${step.tool_name}` : '处理请求');
  if (step.source_names?.length) return `读取 ${step.source_names.join('、')}`;
  if (step.status === 'failed' && step.stage.startsWith('tool:')) {
    return `${label} · 已降级处理`;
  }
  if (step.status === 'completed') {
    if (step.stage === 'request_classification' && step.request_type === 'work') return '已确认是工作问题';
    if (step.stage.startsWith('tool:')) {
      if (evidenceToolStages.has(step.stage) && step.evidence_count) {
        return `${label} · ${step.evidence_count} 条证据`;
      }
      return label;
    }
    if (step.evidence_count !== undefined) return `${label} · ${step.evidence_count} 条证据`;
    if (step.project_count !== undefined) return `${label} · ${step.project_count} 个项目范围`;
  }
  return label;
}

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
  const rawCompleted = result.processing_steps
    ?.filter((step) => step.status === 'completed' && isVisibleProgressStep(step))
    .map(progressLabel);
  const completed = rawCompleted?.filter((label, index) => index === 0 || label !== rawCompleted[index - 1]);
  return {
    id: result.run_id,
    role: 'assistant',
    content: result.answer,
    summary: result.summary,
    createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }),
    answerStatus: result.status === 'clarify' ? 'needs_clarification'
      : result.status === 'conversational' ? undefined : result.status,
    citations,
    answerParts: result.answer_parts?.map((part) => ({
      text: part.text, citationIds: [...new Set(part.citation_ids.filter((id) => visible.has(id)))],
      role: part.presentation_role,
    })),
    ...(completed?.length ? {
      workedDuration: `Worked for ${Math.max(1, Math.round(elapsed / 1000))}s`,
      thoughtSummary: completed.join('\n'),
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
