// Browser side of Board.astro.
import { $ } from '../../lib/client';
import { readI18n } from '../../i18n/client';
import { t } from '../../i18n/format';
import type { BoardStrings } from './i18n';
import { correctSide, type Pair } from './logic';

/** Counts keep every digit of the data file; only thousands separators are added. */
export const fullCount = (n: number): string => n.toLocaleString('en-US');

/**
 * Shows one question. The counts stay hidden until a side is picked, then both appear with the day they were read.
 * `picked` runs once, after the answer is on screen.
 */
export function ask(root: ParentNode, pair: Pair, updated: string, picked: (right: boolean) => void): void {
  const { s } = readI18n<BoardStrings>($('#hl-board', root));
  const feedback = $('#hl-feedback', root);
  const sides = ['#hl-left', '#hl-right'].map((id) => $<HTMLButtonElement>(id, root));
  const answer = correctSide(pair);
  feedback.textContent = '';
  sides.forEach((el, i) => {
    el.className = 'hl-side';
    el.disabled = false;
    $('.hl-name', el).textContent = pair[i].t;
    $('.hl-subs', el).textContent = s.unknown;
    $('.hl-asof', el).textContent = t(s.asOf, { date: updated });
    $('.hl-tag', el).textContent = '';
    el.onclick = () => {
      const right = i === answer;
      sides.forEach((other, j) => {
        other.disabled = true;
        other.onclick = null;
        $('.hl-subs', other).textContent = fullCount(pair[j].s);
      });
      sides[answer].classList.add('is-more');
      $('.hl-tag', sides[answer]).textContent = right ? s.right : s.more;
      if (!right) {
        el.classList.add('is-wrong');
        $('.hl-tag', el).textContent = s.wrong;
      }
      feedback.textContent = t(right ? s.feedbackRight : s.feedbackWrong, { name: pair[answer].t });
      picked(right);
    };
  });
}
