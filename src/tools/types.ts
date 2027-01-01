import type { CategoryId } from '../config/categories';
import type { Locale } from '../i18n/locales';

export interface ToolSection {
  heading: string;
  /** Paragraphs of plain text. Blank-line separated strings become separate <p>. */
  body: string[];
}

/**
 * One locale's metadata for a tool. meta.ts = zh-TW, meta.en.ts = en, meta.ja.ts = ja.
 * All files of a tool share the same slug (the folder name) and category.
 */
export interface ToolMeta {
  /** Must equal the folder name under src/tools/. Becomes the URL: /<slug>/, /en/<slug>/, /ja/<slug>/ */
  slug: string;
  /** Short display name, e.g. 「字數統計」. Used in H1, cards, breadcrumbs. */
  name: string;
  /** <title> text without the site suffix. Lead with the main search keyword. */
  seoTitle: string;
  /** Meta description, keyword-rich and natural. zh 70–160 字, en ~140–160 chars, ja ~80–120 字. */
  description: string;
  category: CategoryId;
  /** Lucide icon name (PascalCase), e.g. 'Calculator'. See https://lucide.dev/icons */
  icon: string;
  /** Search terms people actually type; used for on-site search and JSON-LD keywords. */
  keywords: string[];
  /** One or two sentences shown under the H1. */
  intro: string;
  /** Ordered usage steps. */
  howTo: string[];
  /** Explanatory long-form content (2–4 sections). Main SEO body. */
  sections: ToolSection[];
  /** 3–6 Q&As, emitted as FAQPage structured data. `link` follows the answer on the page, e.g. to a part of the tool. */
  faq: { q: string; a: string; link?: { text: string; href: string } }[];
  /** Slugs of other tools to link to. Same-category tools are added automatically. */
  related?: string[];
  /** Blog posts that discuss this tool (bidirectional linking with blog.6yuwei.com). */
  blogPosts?: { title: string; url: string }[];
  /** Higher shows earlier on the home page. Default 0. */
  priority?: number;
  /** Custom share image dimensions when different from the default 1200 × 630. */
  ogSize?: [number, number];
  /** ISO date the tool was last meaningfully updated (sitemap / JSON-LD). */
  updated: string;
  /**
   * For tools that show what other players made, carried in the URL hash: when the hash contains this text the page loads
   * no ads, so ads never sit next to content the site did not write. bingo uses it to keep ads off the big screen and off
   * phones that wait for a game to begin.
   */
  noAdsWithHash?: string | string[];
  /**
   * For tools whose links carry someone's own words in the URL hash: a hash that starts with this text is moved out of the
   * address into history.state.privateHash before ads and analytics load, so neither can read it from the page URL. The tool
   * reads it back from there, also after a reload or on Back, and listens for 'private-hash' on document: another such link
   * was opened in the same tab.
   */
  privateHash?: string;
}

/** A page of its own for one use of a tool: same UI, its own address and words. */
export interface ToolVariant {
  /** Handed to Tool.astro, which starts with this use. */
  id: string;
  /** Site path, locale prefix included. */
  path: string;
  /** The same page in each locale that has it. */
  alternates: Partial<Record<Locale, string>>;
  meta: Pick<ToolMeta, 'name' | 'seoTitle' | 'description' | 'intro' | 'keywords' | 'sections'>;
}

export function defineTool(meta: ToolMeta): ToolMeta {
  return meta;
}

/** A ToolMeta as served by the registry: tagged with the locale it belongs to. */
export interface LocalizedTool extends ToolMeta {
  locale: Locale;
}
