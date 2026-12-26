// Editing a pack's words on the page: the pack name, the subtitle and every card's emoji, name and text, each in its own box.
import { $ } from '../../lib/client';
import { t } from '../../i18n/format';
import type { Strings } from './i18n';
import { chances, percent, type CustomPack, type PackEdit, type PackLimits } from './schema';

type Words = NonNullable<Strings['client']['editor']>;

export interface Editor {
  /** Fills the boxes from a pack. */
  show(pack: CustomPack): void;
  /** Marks the boxes that must not be empty: 0 = the pack name, 1… = that card's name. */
  mark(blank: number[]): void;
  focus(blank: number): void;
}

export function mountEditor(root: HTMLElement, s: Words, limits: PackLimits, changed: (edit: PackEdit) => void): Editor {
  const titleEl = $<HTMLInputElement>('#cp-title', root);
  const subEl = $<HTMLInputElement>('#cp-sub', root);
  const box = $<HTMLDetailsElement>('#cp-cards', root);
  const list = $('#cp-card-list', root);
  let rows: { name: HTMLInputElement; text: HTMLInputElement; emoji?: HTMLInputElement; error: HTMLElement }[] = [];

  function field(i: number, key: 'emoji' | 'name' | 'text', value: string, max: number): [HTMLElement, HTMLInputElement] {
    const input = document.createElement('input');
    Object.assign(input, { type: 'text', id: `cp-card-${i + 1}-${key}`, value, maxLength: max, autocomplete: 'off' });
    input.setAttribute('aria-label', t(s.boxAria, { n: i + 1, label: s[key].toLowerCase() }));
    const label = document.createElement('label');
    label.className = `cp-box cp-box-${key}`;
    label.append(Object.assign(document.createElement('span'), { textContent: s[key] }), input);
    return [label, input];
  }

  root.querySelector('#cp-step-edit')!.addEventListener('input', (e) => {
    if ((e.target as HTMLInputElement).type === 'radio') return;
    changed({
      title: titleEl.value,
      sub: subEl.value,
      cards: rows.map((r) => ({ name: r.name.value, text: r.text.value, emoji: r.emoji?.value })),
    });
  });

  return {
    show(pack) {
      titleEl.value = pack.title;
      subEl.value = pack.sub;
      $('#cp-cards-title', root).textContent = t(s.cards, { n: pack.cards.length });
      const rates = new Map(chances(pack).map((g) => [g.rarity, percent(g.chance)]));
      rows = [];
      list.replaceChildren(
        ...pack.cards.map((c, i) => {
          const tag = Object.assign(document.createElement('p'), {
            className: 'cp-card-tag',
            textContent: t(s.cardTag, { n: i + 1, rarity: pack.rarities[c.rarity].name, rate: rates.get(c.rarity)! }),
          });
          const [nameBox, name] = field(i, 'name', c.name, limits.name);
          const [textBox, text] = field(i, 'text', c.text, limits.text);
          const error = Object.assign(document.createElement('p'), { className: 'cp-box-error', id: `cp-card-${i + 1}-error`, hidden: true });
          // An emoji can be several code units long; the pack itself keeps at most two of them.
          const [emojiBox, emoji] = c.icon ? [iconBox(c.icon), undefined] : field(i, 'emoji', c.emoji, 32);
          rows.push({ name, text, emoji, error });
          const li = document.createElement('li');
          li.append(tag, emojiBox, nameBox, textBox, error);
          return li;
        }),
      );
      box.open = pack.cards.length <= 20;
    },
    mark(blank) {
      const set = (input: HTMLInputElement, error: HTMLElement, text: string) => {
        if (text) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', error.id);
        } else for (const name of ['aria-invalid', 'aria-describedby']) input.removeAttribute(name);
        error.textContent = text;
        error.hidden = !text;
      };
      set(titleEl, $('#cp-title-error', root), blank.includes(0) ? s.blankTitle : '');
      rows.forEach((r, i) => set(r.name, r.error, blank.includes(i + 1) ? t(s.blankCard, { n: i + 1 }) : ''));
    },
    focus(blank) {
      if (blank) box.open = true;
      (blank ? rows[blank - 1].name : titleEl).focus();
    },
  };

  /** A card showing an icon: its name, which is changed in the JSON. */
  function iconBox(icon: string): HTMLElement {
    const el = document.createElement('div');
    el.className = 'cp-box cp-box-emoji';
    el.append(
      Object.assign(document.createElement('span'), { textContent: s.icon }),
      Object.assign(document.createElement('b'), { textContent: icon, title: icon }),
    );
    return el;
  }
}
