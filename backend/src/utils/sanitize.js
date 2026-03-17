import sanitizeHtml from 'sanitize-html';

const DEFAULT_ALLOWED_TAGS = [
  'h2', 'h3',
  'p', 'br',
  'ul', 'ol', 'li',
  'strong', 'em', 'u', 's',
  'blockquote', 'pre', 'code',
  'a',
];

const DEFAULT_ALLOWED_ATTR = {
  a: ['href', 'target', 'rel'],
};

export function sanitizeRichHtml(html) {
  // Replace Non-Breaking Spaces (U+00A0 / &nbsp;) with regular spaces
  // This fixes the issue where AI-generated text stretches horizontally without wrapping
  let cleanedHtml = (html ?? '')
    .replace(/\u00A0/g, ' ')
    .replace(/&nbsp;/g, ' ');

  return sanitizeHtml(cleanedHtml, {
    allowedTags: DEFAULT_ALLOWED_TAGS,
    allowedAttributes: DEFAULT_ALLOWED_ATTR,
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }),
    },
  });
}

export function sanitizePlainText(text, maxLen = 1000) {
  const t = sanitizeHtml(text ?? '', { allowedTags: [], allowedAttributes: {} }).trim();
  return t.length > maxLen ? t.slice(0, maxLen) : t;
}

