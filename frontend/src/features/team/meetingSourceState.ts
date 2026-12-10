import type { MeetingSourceState } from '@/types/domain';

export function meetingSourceLabel(value?: MeetingSourceState): string {
  if (!value) return '';
  const reasons: Record<string, string> = {
    feishu_minutes_not_ready: '转写尚未生成，等待后自动重试',
    feishu_minutes_unavailable: '飞书暂时不可用，稍后自动重试',
    feishu_minutes_permission_denied: '没有妙记读取权限',
    feishu_minutes_acl_unverified: '无法核验妙记阅读权限',
    feishu_minutes_importer_not_verified: '添加者的飞书身份或项目权限需要重新核验',
    feishu_minutes_not_found: '妙记不存在或已被删除',
    feishu_minutes_import_timeout: '妙记收录重试已达上限',
    meeting_ai_summary_required: '主持人需要先开启 AI 会议纪要',
    meeting_join_permission_denied: '机器人没有入会权限',
    meeting_join_unconfirmed: '入会结果未确认，需要重新邀请',
    meeting_no_transcript: '未获取到会议转写',
    meeting_reader_unverified: '尚未核验你对会议原文的阅读权限',
    meeting_project_unverified: '项目访问权限不可用',
    meeting_processing_failed: '原文处理失败',
    meeting_index_failed: '资料索引失败',
    meeting_no_evidence: '尚无可用于查证的正文片段',
    meeting_calendar_cancelled: '日程已取消，已停止后续入会',
    meeting_calendar_access_denied: '日历授权已失效，已暂停入会',
    meeting_calendar_unavailable: '日历来源不可用，已暂停入会',
    meeting_calendar_unverified: '暂时无法核验日程，已暂停自动入会',
    meeting_rescheduled: '会议已改期，等待新的开会时间',
    meeting_calendar_recovered: '日历已恢复，等待新的会议开始',
    meeting_calendar_replaced: '原日程已更换会议号，请重新选择来源',
  };
  if (value.reason && reasons[value.reason]) return reasons[value.reason];
  return {
    waiting: '已绑定，等待会议开始', joining: '正在入会', recording: '正在收录会议发言',
    processing: '正在收录原文', indexing: '原文已收录，正在建立索引', ready: '已可查证',
    failed: '收录失败，请检查来源权限与后台任务', unavailable: '来源当前不可用',
  }[value.status];
}
