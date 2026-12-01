import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { EvidenceCitation } from '@/types/domain';

/**
 * 统一跨模块引用直达导航协议（INV-04）
 * 点击引用标签后直接跳转站内对应群聊消息 / 文档段落 / 会议纪要，并携带返回路径。
 */
export function useCitationNavigator() {
  const navigate = useNavigate();
  const location = useLocation();

  const jumpToCitation = useCallback(
    (citation: EvidenceCitation) => {
      const returnTo = encodeURIComponent(`${location.pathname}${location.search}`);
      const highlight = citation.anchorId ? `&highlight=${encodeURIComponent(citation.anchorId)}` : '';

      if (citation.targetType === 'group_message') {
        navigate(`/messages?group=${encodeURIComponent(citation.targetId)}${highlight}&returnTo=${returnTo}`);
        return;
      }
      if (citation.targetType === 'document') {
        navigate(`/docs?doc=${encodeURIComponent(citation.targetId)}${highlight}&returnTo=${returnTo}`);
        return;
      }
      navigate(`/meetings?meeting=${encodeURIComponent(citation.targetId)}${highlight}&returnTo=${returnTo}`);
    },
    [location.pathname, location.search, navigate],
  );

  return { jumpToCitation };
}
