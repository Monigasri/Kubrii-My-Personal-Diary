import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Underline,
} from 'lucide-react';

interface RichTextEditorProps {
  editorKey: string;
  initialHtml: string;
  placeholder?: string;
  onChange: (html: string) => void;
  onAttachImageClick: () => void;
}

interface ActiveFormats {
  block: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  unorderedList: boolean;
  orderedList: boolean;
  alignLeft: boolean;
  alignCenter: boolean;
  alignRight: boolean;
  alignJustify: boolean;
}

const DEFAULT_FORMATS: ActiveFormats = {
  block: 'p',
  bold: false,
  italic: false,
  underline: false,
  unorderedList: false,
  orderedList: false,
  alignLeft: true,
  alignCenter: false,
  alignRight: false,
  alignJustify: false,
};

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  editorKey,
  initialHtml,
  placeholder = 'Begin writing on a quiet blank page...',
  onChange,
  onAttachImageClick,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [formats, setFormats] = useState<ActiveFormats>(DEFAULT_FORMATS);

  // Sync content only when switching entry/session so caret never jumps
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    el.innerHTML = initialHtml;
    setFormats(DEFAULT_FORMATS);
  }, [editorKey, initialHtml]);

  const refreshFormats = useCallback(() => {
    const el = editorRef.current;
    const selection = window.getSelection();
    if (!el || !selection || selection.rangeCount === 0) return;
    if (!el.contains(selection.anchorNode)) return;

    try {
      const rawBlock = String(document.queryCommandValue('formatBlock') || 'p')
        .replace(/[<>]/g, '')
        .toLowerCase();

      const alignCenter = document.queryCommandState('justifyCenter');
      const alignRight = document.queryCommandState('justifyRight');
      const alignJustify = document.queryCommandState('justifyFull');
      const alignLeft = !alignCenter && !alignRight && !alignJustify;

      setFormats({
        block: rawBlock || 'p',
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        unorderedList: document.queryCommandState('insertUnorderedList'),
        orderedList: document.queryCommandState('insertOrderedList'),
        alignLeft,
        alignCenter,
        alignRight,
        alignJustify,
      });
    } catch {
      // Ignore queryCommandState errors in edge browser states
    }
  }, []);

  useEffect(() => {
    const onSelectionChange = () => refreshFormats();
    document.addEventListener('selectionchange', onSelectionChange);
    return () =>
      document.removeEventListener('selectionchange', onSelectionChange);
  }, [refreshFormats]);

  const emitChange = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML === '<br>') {
      el.innerHTML = '';
    }
    onChange(el.innerHTML);
  }, [onChange]);

  const applyCommand = (command: string, value?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, value);
    emitChange();
    refreshFormats();
  };

  const applyBlock = (tag: 'P' | 'H1' | 'H2' | 'H3' | 'BLOCKQUOTE') => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    // Toggle back to paragraph if clicking the already active heading/quote
    const targetTag =
      formats.block === tag.toLowerCase() && tag !== 'P' ? 'P' : tag;
    document.execCommand('formatBlock', false, targetTag);
    emitChange();
    refreshFormats();
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const text = event.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
    emitChange();
  };

  const preventBlur = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  return (
    <div className="rich-editor">
      <div
        className="editor-toolbar"
        role="toolbar"
        aria-label="Rich-text formatting toolbar"
      >
        {/* Block headings & paragraph */}
        <div className="editor-toolbar__group">
          <button
            type="button"
            className={`toolbar-btn ${
              formats.block === 'p' || formats.block === 'div' || formats.block === ''
                ? 'toolbar-btn--active'
                : ''
            }`}
            onMouseDown={preventBlur}
            onClick={() => applyBlock('P')}
            title="Paragraph"
            aria-label="Paragraph"
          >
            <Pilcrow size={15} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.block === 'h1' ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyBlock('H1')}
            title="Heading 1"
            aria-label="Heading 1"
          >
            <Heading1 size={15} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.block === 'h2' ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyBlock('H2')}
            title="Heading 2"
            aria-label="Heading 2"
          >
            <Heading2 size={15} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.block === 'h3' ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyBlock('H3')}
            title="Heading 3"
            aria-label="Heading 3"
          >
            <Heading3 size={15} strokeWidth={1.65} />
          </button>
        </div>

        <span className="editor-toolbar__sep" aria-hidden="true" />

        {/* Inline emphasis */}
        <div className="editor-toolbar__group">
          <button
            type="button"
            className={`toolbar-btn ${formats.bold ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('bold')}
            title="Bold (Ctrl+B)"
            aria-label="Bold"
            aria-pressed={formats.bold}
          >
            <Bold size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.italic ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('italic')}
            title="Italic (Ctrl+I)"
            aria-label="Italic"
            aria-pressed={formats.italic}
          >
            <Italic size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.underline ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('underline')}
            title="Underline (Ctrl+U)"
            aria-label="Underline"
            aria-pressed={formats.underline}
          >
            <Underline size={15} strokeWidth={1.75} />
          </button>
        </div>

        <span className="editor-toolbar__sep" aria-hidden="true" />

        {/* Lists & quote */}
        <div className="editor-toolbar__group">
          <button
            type="button"
            className={`toolbar-btn ${formats.unorderedList ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('insertUnorderedList')}
            title="Bullet list"
            aria-label="Bullet list"
            aria-pressed={formats.unorderedList}
          >
            <List size={15} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.orderedList ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('insertOrderedList')}
            title="Numbered list"
            aria-label="Numbered list"
            aria-pressed={formats.orderedList}
          >
            <ListOrdered size={15} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.block === 'blockquote' ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyBlock('BLOCKQUOTE')}
            title="Quote"
            aria-label="Quote"
          >
            <Quote size={15} strokeWidth={1.65} />
          </button>
        </div>

        <span className="editor-toolbar__sep" aria-hidden="true" />

        {/* Text alignment */}
        <div className="editor-toolbar__group">
          <button
            type="button"
            className={`toolbar-btn ${formats.alignLeft ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('justifyLeft')}
            title="Align left"
            aria-label="Align left"
            aria-pressed={formats.alignLeft}
          >
            <AlignLeft size={15} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.alignCenter ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('justifyCenter')}
            title="Align center"
            aria-label="Align center"
            aria-pressed={formats.alignCenter}
          >
            <AlignCenter size={15} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.alignRight ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('justifyRight')}
            title="Align right"
            aria-label="Align right"
            aria-pressed={formats.alignRight}
          >
            <AlignRight size={15} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${formats.alignJustify ? 'toolbar-btn--active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => applyCommand('justifyFull')}
            title="Justify"
            aria-label="Justify"
            aria-pressed={formats.alignJustify}
          >
            <AlignJustify size={15} strokeWidth={1.65} />
          </button>
        </div>

        <span className="editor-toolbar__sep" aria-hidden="true" />

        {/* Quick image attach */}
        <div className="editor-toolbar__group">
          <button
            type="button"
            className="toolbar-btn toolbar-btn--text"
            onMouseDown={preventBlur}
            onClick={onAttachImageClick}
            title="Attach image"
            aria-label="Attach image"
          >
            <ImagePlus size={15} strokeWidth={1.65} />
            <span>Image</span>
          </button>
        </div>
      </div>

      {/* Ruled-paper editable writing canvas */}
      <div className="editor-canvas-wrap ruled-paper">
        <div
          ref={editorRef}
          className="editor-canvas editor-canvas--rich"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Diary entry writing canvas"
          data-placeholder={placeholder}
          onInput={emitChange}
          onBlur={emitChange}
          onKeyUp={refreshFormats}
          onMouseUp={refreshFormats}
          onPaste={handlePaste}
        />
      </div>
    </div>
  );
};
