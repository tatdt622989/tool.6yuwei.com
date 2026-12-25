// Browser-only: lets a text on the card be edited where it stands. Input is plain text within the card's limits.
import { charCount } from './logic';

export interface EditableOptions {
  label: string;
  /** Shown by CSS while the text is empty. */
  placeholder: string;
  max: number;
  /** 1 = a single line; Enter ends the edit. */
  maxLines: number;
  onInput: (text: string) => void;
  /** Editing ended: the text may be shown cleaned up again. */
  onBlur: () => void;
}

const lineCount = (text: string) => text.replace(/\n$/, '').split('\n').length;

function readText(el: HTMLElement): string {
  // innerText turns the <br> and <div> some browsers insert into line breaks.
  return el.innerText.replace(/\r\n|\r/g, '\n').replace(/\u00a0/g, ' ');
}

/** What the caret has selected inside `el` ('' when nothing): it is replaced by the next input. */
function selectedText(el: HTMLElement): string {
  const sel = window.getSelection();
  return sel && sel.rangeCount && el.contains(sel.anchorNode) ? sel.toString() : '';
}

export class EditableText {
  constructor(
    readonly el: HTMLElement,
    private readonly opts: EditableOptions,
  ) {
    el.dataset.placeholder = opts.placeholder;
    el.classList.add('sc-edit');
    el.addEventListener('beforeinput', this.onBeforeInput);
    el.addEventListener('input', this.onInput);
    el.addEventListener('paste', this.onPaste);
    el.addEventListener('drop', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || (e.key === 'Enter' && opts.maxLines === 1 && !e.isComposing)) {
        e.preventDefault();
        el.blur();
      }
    });
    el.addEventListener('blur', () => opts.onBlur());
  }

  /** Off while the message is still covered: it must be neither reachable by keyboard nor read out. */
  enable(on: boolean): void {
    const { el, opts } = this;
    if (on === el.isContentEditable) return;
    if (!on) {
      el.blur();
      el.removeAttribute('contenteditable');
      for (const name of ['role', 'aria-label', 'aria-multiline', 'enterkeyhint']) el.removeAttribute(name);
      return;
    }
    // Baseline since March 2025 (https://web.dev/blog/web-platform-03-2025, read 2026-12-25). Older browsers throw or
    // ignore it; there, plain editing plus the handlers below give the same result.
    try {
      el.contentEditable = 'plaintext-only';
    } catch {
      /* not supported */
    }
    if (!el.isContentEditable) el.contentEditable = 'true';
    el.setAttribute('role', 'textbox');
    el.setAttribute('aria-label', opts.label);
    if (opts.maxLines > 1) el.setAttribute('aria-multiline', 'true');
    else el.setAttribute('enterkeyhint', 'done');
  }

  /** Puts the caret after the last character. */
  focus(): void {
    this.el.focus();
    const sel = window.getSelection();
    sel?.selectAllChildren(this.el);
    sel?.collapseToEnd();
  }

  private room(): number {
    return this.opts.max - charCount(readText(this.el).replace(/\n$/, '')) + charCount(selectedText(this.el));
  }

  private onBeforeInput = (e: InputEvent): void => {
    if (e.inputType.startsWith('format')) return e.preventDefault();
    if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') {
      if (this.opts.maxLines === 1 || this.room() < 1 || lineCount(readText(this.el)) >= this.opts.maxLines) e.preventDefault();
      return;
    }
    // Text being composed (accents, CJK) cannot be refused; onInput cuts it once it is done.
    if (e.isComposing || !e.inputType.startsWith('insert') || !e.data) return;
    if (charCount(e.data) > this.room()) e.preventDefault();
  };

  private onInput = (e: Event): void => {
    let text = readText(this.el);
    if (text.trim() === '') {
      // Browsers leave a <br> behind; without it the placeholder shows.
      if (text.replace(/\n/g, '') === '') this.el.replaceChildren();
      text = '';
    }
    if (!(e as InputEvent).isComposing && charCount(text.replace(/\n$/, '')) > this.opts.max) {
      text = Array.from(text).slice(0, this.opts.max).join('');
      this.el.textContent = text;
      this.focus();
    }
    this.opts.onInput(text);
  };

  private onPaste = (e: ClipboardEvent): void => {
    e.preventDefault();
    let text = (e.clipboardData?.getData('text/plain') ?? '').replace(/\r\n|\r/g, '\n');
    if (this.opts.maxLines === 1) text = text.replace(/\s+/g, ' ').trim();
    text = Array.from(text).slice(0, Math.max(0, this.room())).join('');
    // Keeps undo working, which setting the text directly would not.
    if (text) document.execCommand('insertText', false, text);
  };
}
