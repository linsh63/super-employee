import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/services/api/httpClient';

export function crudErrorMessage(error: unknown): string {
  const code = error instanceof ApiError ? error.code : error && typeof error === 'object' && 'code' in error ? error.code : undefined;
  if (code === 'space_upload_failed') return '部分文件未能收录，请检查文件格式、大小或网络后重试。';
  if (code === 'space_revision_conflict') return '内容已被其他人更新，当前修改未保存，请刷新后处理。';
  if (code === 'team_owner_required') return '只有团队负责人可以执行此操作。';
  if (code === 'source_configuration_changed') return '来源配置已被更新，请刷新后重试。';
  if (code === 'space_item_read_only') return '该来源的原文是只读资料。';
  if (error instanceof ApiError && [401,403,404].includes(error.status)) return '对象已不可用或权限已变化，请刷新后重试。';
  return '操作未完成，请稍后重试。';
}

/** Keep the original dialog and its draft until the server confirms success. */
export function useCrudAction(scope: string) {
  const [busy,setBusy] = useState(false), [error,setError] = useState<string | null>(null);
  const epoch = useRef(0), locked = useRef(false);
  useEffect(() => {
    epoch.current += 1; locked.current = false; setBusy(false); setError(null);
    return () => { epoch.current += 1; locked.current = false; };
  },[scope]);
  const run = useCallback(async <T,>(operation: () => Promise<T>, success?: (value: T) => void) => {
    if (locked.current) return false;
    const current = epoch.current;
    locked.current = true; setBusy(true); setError(null);
    try {
      const value = await operation();
      if (epoch.current !== current) return false;
      success?.(value);
      return true;
    } catch (failure) {
      if (epoch.current === current) setError(crudErrorMessage(failure));
      return false;
    } finally {
      if (epoch.current === current) { locked.current = false; setBusy(false); }
    }
  },[scope]);
  return {busy,error,run};
}
