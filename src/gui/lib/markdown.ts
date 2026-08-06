import { Marked } from 'marked';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Allowlist of URL schemes safe for href; everything else (javascript:,
// data:, vbscript:, file:, etc.) is dropped and rendered as plain text.
const SAFE_URL_RE = /^(?:https?:|mailto:|tel:)/i;

function sanitizeHref(href: string): string | null {
  if (!href || href.startsWith('#')) return href;
  if (SAFE_URL_RE.test(href)) return href;
  return null;
}

const guiMarked = new Marked({
  renderer: {
    // Escape raw HTML tags embedded in source (e.g. [label](url) where label
    // contains <script>), but preserve the formatting tags that marked
    // itself generates (<code>, <strong>, etc.) since those are legitimate.
    html(token) {
      return escapeHtml(token.text ?? '');
    },
    // Separate instance from terminal/markdown.ts's ANSI-terminal renderer —
    // this one renders real HTML for the GUI pages. Links open in a new tab
    // since they're all external (LinkedIn, GitHub, project demos).
    link({ href, title, tokens }) {
      const label = this.parser.parseInline(tokens);
      const safeHref = sanitizeHref(href);
      if (!safeHref) return label;
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      return `<a href="${escapeHtml(safeHref)}"${titleAttr} target="_blank" rel="noopener noreferrer">${label}</a>`;
    },
  },
});

export function renderMarkdownHtml(source: string): string {
  return guiMarked.parse(source, { async: false }) as string;
}
