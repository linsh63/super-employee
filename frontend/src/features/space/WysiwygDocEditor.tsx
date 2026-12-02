import { useEffect, useMemo, useRef } from 'react';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import { marked } from 'marked';
import TurndownService from 'turndown';

function createTurndown(): TurndownService {
  const td = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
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

interface WysiwygDocEditorProps {
  initialMarkdown: string;
  autoFocus?: boolean;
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
  autoFocus = false,
  onSaveMarkdown,
  onDirtyStateChange,
}: WysiwygDocEditorProps) {
  const turndown = useMemo(() => createTurndown(), []);
  const initialHtml = useMemo(() => markdownToHtml(initialMarkdown), [initialMarkdown]);

  const onSaveRef = useRef(onSaveMarkdown);
  const onDirtyRef = useRef(onDirtyStateChange);
  const timerRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const latestMarkdownRef = useRef(initialMarkdown);

  onSaveRef.current = onSaveMarkdown;
  onDirtyRef.current = onDirtyStateChange;

  const flushSave = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!dirtyRef.current) return;
    dirtyRef.current = false;
    onSaveRef.current(latestMarkdownRef.current);
    onDirtyRef.current?.(false);
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: '直接输入内容，支持 # 标题、- 列表、> 引用、**加粗** 等快捷排版…',
      }),
    ],
    content: initialHtml,
    autofocus: autoFocus ? 'end' : false,
    onUpdate({ editor: currentEditor }) {
      const html = currentEditor.getHTML();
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

  // 进入任意可编辑文档时，默认将光标聚焦在正文末尾
  useEffect(() => {
    if (!autoFocus || !editor) return;
    const raf = window.requestAnimationFrame(() => {
      if (!editor.isDestroyed) {
        editor.commands.focus('end');
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [autoFocus, editor]);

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
        flushSave();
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
      <BubbleMenu
        editor={editor}
        options={{ placement: 'top' }}
      >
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
