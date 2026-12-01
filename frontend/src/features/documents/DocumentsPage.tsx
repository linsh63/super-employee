import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Folder, FolderOpen, FileText, Plus, Upload, Shield } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { services } from '@/services/registry';
import { ReturnBanner } from '@/components/citation/ReturnBanner';
import type { DocFolder, DocumentItem } from '@/types/domain';

function lifecycleMeta(status: DocumentItem['lifecycleStatus']) {
  if (status === 'pending_review') {
    return { label: '待确认冲突', dot: 'var(--dot-conflict)' };
  }
  if (status === 'outdated') {
    return { label: '历史归档', dot: 'var(--dot-insufficient)' };
  }
  return { label: '现行生效', dot: 'var(--dot-answered)' };
}

export function DocumentsPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const [searchParams, setSearchParams] = useSearchParams();
  const [folders, setFolders] = useState<DocFolder[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const paramDoc = searchParams.get('doc');
  const highlightAnchor = searchParams.get('highlight');

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    Promise.all([
      services.core.documents.listFolders(currentUser.id),
      services.core.documents.listDocuments(currentUser.id),
    ]).then(([folderList, docList]) => {
      if (!active) return;
      setFolders(folderList);
      setDocuments(docList);
      setSelectedDocId((prev) => {
        if (paramDoc && docList.some((d) => d.id === paramDoc)) {
          return paramDoc;
        }
        if (prev && docList.some((d) => d.id === prev)) {
          return prev;
        }
        return docList[0]?.id ?? null;
      });
    });
    return () => {
      active = false;
    };
  }, [currentUser, paramDoc]);

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === selectedDocId) ?? null,
    [documents, selectedDocId],
  );

  const rootFolders = folders.filter((f) => f.parentId === null);

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* 第二栏：类飞书 / Notion 极简文件夹目录树 */}
      <section
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
        className="flex w-[264px] shrink-0 flex-col border-r"
      >
        <div className="flex h-[52px] shrink-0 items-center justify-between px-3.5">
          <h2 className="text-[14px] font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
            文档
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="上传文档"
              style={{ borderColor: 'var(--border-default)', color: 'var(--ink-secondary)' }}
              className="rounded-md border p-1.5 hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              title="新建文档"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-default)',
                color: 'var(--ink-primary)',
              }}
              className="rounded-md border p-1.5 hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-2.5 pb-5">
          {rootFolders.map((root) => {
            const subFolders = folders.filter((f) => f.parentId === root.id);
            const directDocs = documents.filter((d) => d.folderId === root.id);
            return (
              <div key={root.id}>
                <div
                  style={{ color: 'var(--ink-muted)' }}
                  className="mb-1 flex items-center gap-1.5 px-2 py-1 text-[11.5px] font-medium"
                >
                  <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>{root.name}</span>
                </div>

                <div className="space-y-0.5 pl-1.5">
                  {directDocs.map((doc) => {
                    const isSelected = doc.id === selectedDocId;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          setSelectedDocId(doc.id);
                          setSearchParams({ doc: doc.id }, { replace: true });
                        }}
                        style={{
                          backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                          borderColor: isSelected ? 'var(--border-subtle)' : 'transparent',
                          color: isSelected ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-md border px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <FileText className="h-3.5 w-3.5 shrink-0 opacity-70" strokeWidth={1.6} />
                          <span className="truncate font-medium">{doc.title}</span>
                        </span>
                        <span className="tp-tabular shrink-0 font-mono text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                          {doc.version}
                        </span>
                      </button>
                    );
                  })}

                  {subFolders.map((sub) => {
                    const subDocs = documents.filter((d) => d.folderId === sub.id);
                    return (
                      <div key={sub.id} className="mt-1">
                        <div
                          style={{ color: 'var(--ink-muted)' }}
                          className="flex items-center gap-1.5 px-2 py-1 text-[11.5px]"
                        >
                          <Folder className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>{sub.name}</span>
                        </div>
                        <div className="space-y-0.5 pl-3">
                          {subDocs.map((doc) => {
                            const isSelected = doc.id === selectedDocId;
                            return (
                              <button
                                key={doc.id}
                                type="button"
                                onClick={() => {
                                  setSelectedDocId(doc.id);
                                  setSearchParams({ doc: doc.id }, { replace: true });
                                }}
                                style={{
                                  backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                                  borderColor: isSelected ? 'var(--border-subtle)' : 'transparent',
                                  color: isSelected ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                                }}
                                className="flex w-full items-center justify-between gap-2 rounded-md border px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <FileText className="h-3.5 w-3.5 shrink-0 opacity-70" strokeWidth={1.6} />
                                  <span className="truncate font-medium">{doc.title}</span>
                                </span>
                                <span className="tp-tabular shrink-0 font-mono text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                                  {doc.version}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 第三栏：干净文档正文画布 */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ReturnBanner />

        {activeDoc ? (
          <>
            <header
              style={{ borderColor: 'var(--border-subtle)' }}
              className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b px-8"
            >
              <div className="flex items-center gap-3 text-xs">
                {(() => {
                  const meta = lifecycleMeta(activeDoc.lifecycleStatus);
                  return (
                    <span
                      style={{
                        borderColor: 'var(--border-default)',
                        color: 'var(--ink-secondary)',
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium"
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.dot }} />
                      {meta.label}
                    </span>
                  );
                })()}
                <span className="tp-tabular font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {activeDoc.version}
                </span>
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--ink-muted)' }}>
                  <Shield className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {activeDoc.visibilityLabel}
                </span>
              </div>
              <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                更新于 {activeDoc.updatedAt}
              </span>
            </header>

            <div className="flex-1 overflow-y-auto px-10 py-8">
              <article className="mx-auto max-w-[720px]">
                {activeDoc.lastRevisedByBotNote && (
                  <div
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-secondary)',
                    }}
                    className="mb-6 rounded-lg border px-3.5 py-2 text-xs"
                  >
                    {activeDoc.lastRevisedByBotNote}
                  </div>
                )}

                <div className={`space-y-4 rounded-lg p-1 ${highlightAnchor ? 'tp-highlight-arrival' : ''}`}>
                  {activeDoc.content.split('\n\n').map((block, idx) => {
                    if (block.startsWith('# ')) {
                      return (
                        <h1
                          key={idx}
                          className="text-2xl font-semibold tracking-tight"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {block.slice(2)}
                        </h1>
                      );
                    }
                    if (block.startsWith('## ')) {
                      return (
                        <h2
                          key={idx}
                          className="pt-3 text-[15px] font-semibold"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {block.slice(3)}
                        </h2>
                      );
                    }
                    return (
                      <p
                        key={idx}
                        className="text-[14.5px] leading-[1.8]"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {block}
                      </p>
                    );
                  })}
                </div>
              </article>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm" style={{ color: 'var(--ink-muted)' }}>
            当前角色下暂无可查阅文档
          </div>
        )}
      </section>
    </div>
  );
}
