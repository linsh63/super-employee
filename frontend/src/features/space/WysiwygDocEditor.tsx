import { useEffect, useMemo, useRef } from 'react';
import { Extension } from '@tiptap/core';
import Placeholder from '@tiptap/extension-placeholder';
import type { Node as PmNode } from '@tiptap/pm/model';
import { Plugin, PluginKey, Selection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { EditorContent, useEditor } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import { TableKit } from '@tiptap/extension-table';
import { marked } from 'marked';
import TurndownService from 'turndown';
import { tables } from 'turndown-plugin-gfm';

function createTurndown(): TurndownService {
  const td = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
  });
  td.use(tables);
  // Tiptap cells contain paragraphs. Keep them on one GFM row, preserve empty
  // cells/line breaks, and escape literal pipes so they cannot create columns.
  td.addRule('editorTableCell', {
    filter: ['th', 'td'],
    replacement: (content, node) => {
      const cell = node as HTMLTableCellElement;
      // The GFM plugin reads align from the heading cells after their conversion.
      if (cell.style.textAlign) cell.setAttribute('align', cell.style.textAlign);
      const value = content.trim().replace(/\|/g, '\\|').replace(/\s*\n+\s*/g, '<br>');
      return `${cell.cellIndex === 0 ? '| ' : ' '}${value} |`;
    },
  });
  td.addRule('strikethrough', {
    filter: (node) =>
      node.nodeName === 'DEL' || node.nodeName === 'S' || node.nodeName === 'STRIKE',
    replacement: (content) => `~~${content}~~`,
  });
  return td;
}

function markdownToHtml(markdown: string): string {
  if (!markdown.trim()) return '';
  return marked.parse(markdown, {
    async: false,
    gfm: true,
    breaks: true,
  }) as string;
}

/** 去除空白与常见中英文标点，便于在排版/加粗拆分后仍精准命中原文 */
function normalizeForMatch(text: string): string {
  return text.replace(/[\s，。、；：！？,.!?;:（）()【】[\]「」“”"'`*_~|\-]/g, '').toLowerCase();
}

interface SnippetMatchRange {
  from: number;
  to: number;
  blockFrom: number;
  blockTo: number;
}

/**
 * 在 ProseMirror 文档中查找引用片段的精确起止区间及所属块级节点（完全独立于光标/选区）
 */
function findSnippetMatchRange(doc: PmNode, snippet: string): SnippetMatchRange | null {
  const trimmed = snippet.trim();
  if (!trimmed) return null;

  let normText = '';
  const normPositions: number[] = [];

  doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    const raw = node.text;
    for (let i = 0; i < raw.length; i += 1) {
      const ch = normalizeForMatch(raw[i]);
      if (ch) {
        normText += ch;
        normPositions.push(pos + i);
      }
    }
  });

  if (!normText) return null;

  const fullNorm = normalizeForMatch(trimmed);
  const candidates: string[] = [];
  if (fullNorm) {
    candidates.push(fullNorm);
    for (const len of [28, 18, 12, 7]) {
      if (fullNorm.length > len) {
        candidates.push(fullNorm.slice(0, len));
      }
    }
  }
  for (const part of trimmed.split(/[，。；：！？\n]/)) {
    const pNorm = normalizeForMatch(part);
    if (pNorm.length >= 4) {
      candidates.push(pNorm);
      if (pNorm.length > 8) candidates.push(pNorm.slice(0, 8));
      if (pNorm.length > 5) candidates.push(pNorm.slice(0, 5));
    }
  }
  if (fullNorm.length >= 4) {
    for (let i = 0; i <= fullNorm.length - 4; i += 2) {
      candidates.push(fullNorm.slice(i, i + 4));
    }
  }

  for (const needle of candidates) {
    const idx = normText.indexOf(needle);
    if (idx !== -1 && idx < normPositions.length) {
      const from = normPositions[idx];
      const endIdx = Math.min(normPositions.length - 1, idx + needle.length - 1);
      const to = normPositions[endIdx] + 1;
      const $pos = doc.resolve(from);
      // 找到包含该文本的最近块级节点（paragraph / heading / listItem）
      let blockDepth = $pos.depth;
      while (blockDepth > 1 && !$pos.node(blockDepth).isTextblock) {
        blockDepth -= 1;
      }
      // A table citation identifies a whole row rather than one cell paragraph.
      for (let depth = $pos.depth; depth > 0; depth -= 1) {
        if ($pos.node(depth).type.name === 'tableRow') {
          blockDepth = depth;
          break;
        }
      }
      const blockFrom = $pos.before(blockDepth);
      const blockTo = $pos.after(blockDepth);
      return { from, to, blockFrom, blockTo };
    }
  }

  return null;
}

interface LocateHighlightMeta {
  range: SnippetMatchRange | null;
  phase: 'active' | 'fade' | 'clear';
}

const locateHighlightPluginKey = new PluginKey<DecorationSet>('seLocateHighlight');

/**
 * 基于 ProseMirror DecorationSet 的独立引用高亮插件：
 * - 完全不依赖文档光标或选区，不影响编辑光标停留在文档末尾
 * - 不修改文档内容，不会触发 onUpdate / 自动保存
 */
const LocateHighlightExtension = Extension.create({
  name: 'seLocateHighlight',
  addProseMirrorPlugins() {
    return [
      new Plugin<DecorationSet>({
        key: locateHighlightPluginKey,
        state: {
          init: () => DecorationSet.empty,
          apply(tr, prev) {
            const meta = tr.getMeta(locateHighlightPluginKey) as LocateHighlightMeta | undefined;
            if (!meta) {
              return prev.map(tr.mapping, tr.doc);
            }
            if (meta.phase === 'clear' || !meta.range) {
              return DecorationSet.empty;
            }
            const { blockFrom, blockTo } = meta.range;
            const blockClass =
              meta.phase === 'active' ? 'se-locate-flash' : 'se-locate-flash-fade';
            return DecorationSet.create(tr.doc, [
              Decoration.node(blockFrom, blockTo, { class: blockClass }),
            ]);
          },
        },
        props: {
          decorations(state) {
            return locateHighlightPluginKey.getState(state) ?? DecorationSet.empty;
          },
        },
      }),
    ];
  },
});

interface WysiwygDocEditorProps {
  initialMarkdown: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  /** 从 Chat 引用跳转查看原文时传入，基于独立 Decoration 高亮命中段落与片段，不影响光标位置 */
  locateText?: string | null;
  locateNonce?: number;
  onLocateComplete?: () => void;
  onSaveMarkdown: (markdown: string) => void;
  onDirtyStateChange?: (saving: boolean) => void;
}

/**
 * 所见即所得文档编辑器（参考豆包 / ChatGPT Canvas）：
 * - 打开即可直接输入，无需切换“编辑/预览”模式
 * - 支持实时 Markdown 快捷语法（# 标题、- 列表、1. 编号、> 引用、**加粗**、`代码`）
 * - 选中文本自动浮现轻量排版条，后台静默防抖自动保存并还原为标准 Markdown
 */
export function WysiwygDocEditor({
  initialMarkdown,
  readOnly = false,
  autoFocus = false,
  locateText = null,
  locateNonce = 0,
  onLocateComplete,
  onSaveMarkdown,
  onDirtyStateChange,
}: WysiwygDocEditorProps) {
  const turndown = useMemo(() => createTurndown(), []);
  const initialHtml = useMemo(() => markdownToHtml(initialMarkdown), [initialMarkdown]);

  const onSaveRef = useRef(onSaveMarkdown);
  const onDirtyRef = useRef(onDirtyStateChange);
  const onLocateCompleteRef = useRef(onLocateComplete);
  const timerRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const latestMarkdownRef = useRef(initialMarkdown);

  onSaveRef.current = onSaveMarkdown;
  onDirtyRef.current = onDirtyStateChange;
  onLocateCompleteRef.current = onLocateComplete;

  const flushSave = (force = false) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!dirtyRef.current && !force) return;
    dirtyRef.current = false;
    onSaveRef.current(latestMarkdownRef.current);
    onDirtyRef.current?.(false);
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      TableKit.configure({ table: { renderWrapper: true } }),
      Placeholder.configure({
        placeholder: '直接输入内容，支持 # 标题、- 列表、> 引用、**加粗** 等快捷排版…',
      }),
      LocateHighlightExtension,
    ],
    content: initialHtml,
    editable: !readOnly,
    autofocus: false,
    onUpdate({ editor: currentEditor, transaction }) {
      // Selection/highlight transactions may append Tiptap's trailing paragraph.
      // Only an actual document edit should start autosave or rebuild its index.
      if (!transaction.docChanged) return;
      const html = document.createElement('div');
      html.innerHTML = currentEditor.getHTML();
      // Tiptap emits a colgroup for visual widths. The GFM table plugin expects
      // the heading/body first; colgroup has no Markdown content to preserve.
      html.querySelectorAll('table > colgroup').forEach((node) => node.remove());
      const markdown = currentEditor.isEmpty ? '' : turndown.turndown(html).trimEnd();
      latestMarkdownRef.current = markdown;
      dirtyRef.current = true;
      onDirtyRef.current?.(true);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        flushSave();
      }, 450);
    },
  });

  useEffect(() => {
    editor?.setEditable(!readOnly, false);
  }, [editor, readOnly]);

  // 职责 1（独立）：可编辑文档打开后，将文档编辑光标稳稳放在正文末尾
  useEffect(() => {
    if (!editor || !autoFocus) return;
    let cancelled = false;
    let userInteracted = false;
    let rafId: number | null = null;
    let t1: number | null = null;
    let t2: number | null = null;
    let attempts = 0;
    let domEl: HTMLElement | null = null;

    const markInteracted = () => {
      userInteracted = true;
    };

    const placeCaretAtEnd = () => {
      if (cancelled || userInteracted || editor.isDestroyed) return;
      try {
        const endSel = Selection.atEnd(editor.state.doc);
        editor.view.dispatch(editor.state.tr.setSelection(endSel));
        editor.view.focus();
      } catch {
        // 忽略卸载竞态
      }
    };

    const waitMount = () => {
      if (cancelled || editor.isDestroyed) return;
      let mounted = false;
      try {
        mounted = Boolean(editor.view?.dom && document.contains(editor.view.dom));
      } catch {
        mounted = false;
      }
      if (!mounted) {
        if (attempts < 24) {
          attempts += 1;
          rafId = window.requestAnimationFrame(waitMount);
        }
        return;
      }

      domEl = editor.view.dom;
      domEl.addEventListener('mousedown', markInteracted, { once: true });
      domEl.addEventListener('keydown', markInteracted, { once: true });

      // 聚焦前先隐藏光标，待末尾选区同步落位后再显示，视觉上一步到位、绝不在开头闪现
      domEl.style.caretColor = 'transparent';
      domEl.focus({ preventScroll: true });
      t1 = window.setTimeout(() => {
        placeCaretAtEnd();
        if (domEl) domEl.style.caretColor = '';
      }, 30);
      // 二次校验兜底（兼容 StrictMode 挂载或末尾为列表节点时的浏览器重排）
      t2 = window.setTimeout(() => {
        if (cancelled || userInteracted || editor.isDestroyed) return;
        const endPos = Selection.atEnd(editor.state.doc).from;
        if (editor.state.selection.from !== endPos) {
          placeCaretAtEnd();
        }
        if (domEl) domEl.style.caretColor = '';
      }, 140);
    };

    rafId = window.requestAnimationFrame(waitMount);

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (t1 !== null) window.clearTimeout(t1);
      if (t2 !== null) window.clearTimeout(t2);
      if (domEl) {
        domEl.style.caretColor = '';
        domEl.removeEventListener('mousedown', markInteracted);
        domEl.removeEventListener('keydown', markInteracted);
      }
    };
  }, [autoFocus, editor]);

  // 职责 2（完全独立于光标）：基于 ProseMirror DecorationSet 渲染 4 秒浅蓝高亮并平滑淡出
  useEffect(() => {
    if (!editor || !locateText) return;
    let cancelled = false;
    let rafId: number | null = null;
    let holdTimer: number | null = null;
    let clearTimer: number | null = null;
    let attempts = 0;

    const dispatchMeta = (meta: LocateHighlightMeta) => {
      if (editor.isDestroyed) return;
      try {
        editor.view.dispatch(editor.state.tr.setMeta(locateHighlightPluginKey, meta));
      } catch {
        // 忽略卸载竞态
      }
    };

    const runLocate = () => {
      if (cancelled || editor.isDestroyed) return;
      let mounted = false;
      try {
        mounted = Boolean(editor.view?.dom && document.contains(editor.view.dom));
      } catch {
        mounted = false;
      }
      if (!mounted) {
        if (attempts < 24) {
          attempts += 1;
          rafId = window.requestAnimationFrame(runLocate);
        }
        return;
      }

      const range = findSnippetMatchRange(editor.state.doc, locateText);
      if (!range) {
        onLocateCompleteRef.current?.();
        return;
      }

      // 施加独立 Decoration 高亮（不动 Selection、不动光标、不触发保存）
      dispatchMeta({ range, phase: 'active' });

      // 滚动高亮块至视口居中
      window.requestAnimationFrame(() => {
        if (cancelled || editor.isDestroyed) return;
        try {
          const domNode = editor.view.nodeDOM(range.blockFrom);
          if (domNode instanceof HTMLElement) {
            domNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } catch {
          // 忽略 DOM 边界情况
        }
      });

      holdTimer = window.setTimeout(() => {
        if (cancelled) return;
        dispatchMeta({ range, phase: 'fade' });
        clearTimer = window.setTimeout(() => {
          if (cancelled) return;
          dispatchMeta({ range: null, phase: 'clear' });
          onLocateCompleteRef.current?.();
        }, 680);
      }, 4000);
    };

    rafId = window.requestAnimationFrame(runLocate);

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      if (clearTimer !== null) window.clearTimeout(clearTimer);
      dispatchMeta({ range: null, phase: 'clear' });
    };
  }, [locateText, locateNonce, editor]);

  // 切走文件或卸载时立即保存未落盘改动
  useEffect(() => {
    return () => {
      flushSave();
    };
  }, []);

  // Cmd/Ctrl + S 立即保存
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        flushSave(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!editor) return null;

  const formatButtons: Array<{
    key: string;
    label: string;
    title: string;
    active: boolean;
    className?: string;
    run: () => void;
  }> = [
    {
      key: 'h1',
      label: 'H1',
      title: '一级标题',
      active: editor.isActive('heading', { level: 1 }),
      run: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      key: 'h2',
      label: 'H2',
      title: '二级标题',
      active: editor.isActive('heading', { level: 2 }),
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      key: 'bold',
      label: 'B',
      title: '加粗 (⌘B)',
      active: editor.isActive('bold'),
      className: 'font-bold',
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      key: 'italic',
      label: 'I',
      title: '斜体 (⌘I)',
      active: editor.isActive('italic'),
      className: 'italic',
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      key: 'strike',
      label: 'S',
      title: '删除线',
      active: editor.isActive('strike'),
      className: 'line-through',
      run: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      key: 'code',
      label: '</>',
      title: '行内代码',
      active: editor.isActive('code'),
      className: 'font-mono text-[11.5px]',
      run: () => editor.chain().focus().toggleCode().run(),
    },
    {
      key: 'bullet',
      label: '• 列表',
      title: '无序列表',
      active: editor.isActive('bulletList'),
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      key: 'quote',
      label: '引用',
      title: '引用块',
      active: editor.isActive('blockquote'),
      run: () => editor.chain().focus().toggleBlockquote().run(),
    },
  ];

  return (
    <div className="se-wysiwyg relative">
      <BubbleMenu editor={editor} options={{ placement: 'top' }}>
        <div
          style={{
            backgroundColor: 'var(--se-popover-card-bg)',
            borderColor: 'var(--se-divider)',
            boxShadow: 'var(--se-popover-shadow)',
            backdropFilter: 'blur(12px)',
          }}
          className="flex items-center gap-0.5 rounded-[10px] border p-1"
        >
          {formatButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              title={btn.title}
              onMouseDown={(e) => e.preventDefault()}
              onClick={btn.run}
              style={{
                backgroundColor: btn.active ? 'var(--se-row-active)' : undefined,
                color: btn.active ? 'var(--se-sidebar-title)' : 'var(--color-text-secondary)',
              }}
              className={`flex h-7 items-center justify-center rounded-md px-2 text-[12.5px] transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer ${
                btn.className ?? ''
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </BubbleMenu>

      <EditorContent editor={editor} />
    </div>
  );
}
