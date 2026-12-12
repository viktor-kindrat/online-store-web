import DOMPurify, {
  type Config,
  type ElementHook,
  type UponSanitizeAttributeHook,
} from 'isomorphic-dompurify';

const RICH_TEXT_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'code',
  'pre',
  'blockquote',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'hr',
  'a',
  'img',
  'span',
];

const RICH_TEXT_ATTRIBUTES = [
  'href',
  'target',
  'rel',
  'src',
  'alt',
  'title',
  'style',
  'start',
];

const SAFE_URL = /^(?:https?:|mailto:)/i;
const SAFE_IMAGE_URL = /^https?:/i;
const BLANK_TARGET = '_blank';
const BLANK_TARGET_REL = 'noopener noreferrer';
const LIST_START = /^\d{1,6}$/;

const STYLE_VALUE_RULES: Readonly<Record<string, RegExp>> = {
  'font-size': /^\d{1,3}(?:\.\d{1,3})?(?:px|rem|em|%)$/,
  width: /^\d{1,4}(?:\.\d{1,3})?(?:px|%)$/,
  height: /^(?:auto|\d{1,4}(?:\.\d{1,3})?px)$/,
  color:
    /^(?:#[\da-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d{1,3})\s*)?\)|[a-z]{3,20})$/,
};

const RICH_TEXT_CONFIG: Config = {
  ALLOWED_TAGS: RICH_TEXT_TAGS,
  ALLOWED_ATTR: RICH_TEXT_ATTRIBUTES,
  ALLOW_DATA_ATTR: false,
  ALLOW_ARIA_ATTR: false,
};

function safeInlineStyle(style: string): string {
  return style
    .split(';')
    .flatMap((declaration) => {
      const separator = declaration.indexOf(':');
      if (separator < 0) {
        return [];
      }
      const property = declaration.slice(0, separator).trim().toLowerCase();
      const value = declaration.slice(separator + 1).trim().toLowerCase();
      const rule = STYLE_VALUE_RULES[property];
      return rule?.test(value) ? [`${property}: ${value}`] : [];
    })
    .join('; ');
}

const keepSafeStyle: UponSanitizeAttributeHook = (_node, event) => {
  if (event.attrName !== 'style') {
    return;
  }
  const style = safeInlineStyle(event.attrValue);
  if (style) {
    event.attrValue = style;
  } else {
    event.keepAttr = false;
  }
};

function secureLink(link: Element): void {
  const href = link.getAttribute('href');
  if (href !== null && !SAFE_URL.test(href.trim())) {
    link.removeAttribute('href');
  }
  if (link.getAttribute('target') === BLANK_TARGET) {
    link.setAttribute('rel', BLANK_TARGET_REL);
    return;
  }
  link.removeAttribute('target');
  link.removeAttribute('rel');
}

function secureImage(image: Element): void {
  const src = image.getAttribute('src');
  if (src === null || !SAFE_IMAGE_URL.test(src.trim())) {
    image.remove();
  }
}

const secureElement: ElementHook = (element) => {
  const tag = element.tagName.toLowerCase();
  if (tag === 'a') {
    secureLink(element);
  } else {
    element.removeAttribute('target');
    element.removeAttribute('rel');
  }
  if (tag === 'img') {
    secureImage(element);
  } else {
    element.removeAttribute('src');
  }
  const start = element.getAttribute('start');
  if (start !== null && (tag !== 'ol' || !LIST_START.test(start))) {
    element.removeAttribute('start');
  }
};

export function sanitizeRichText(html: string): string {
  DOMPurify.addHook('uponSanitizeAttribute', keepSafeStyle);
  DOMPurify.addHook('afterSanitizeAttributes', secureElement);
  try {
    return DOMPurify.sanitize(html, RICH_TEXT_CONFIG);
  } finally {
    DOMPurify.removeHook('uponSanitizeAttribute', keepSafeStyle);
    DOMPurify.removeHook('afterSanitizeAttributes', secureElement);
  }
}
