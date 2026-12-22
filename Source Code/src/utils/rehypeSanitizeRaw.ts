import type { Element, Root } from 'hast';
import { SKIP, visit } from 'unist-util-visit';

/** Removed together with everything inside them */
const DROPPED = new Set(['script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'link', 'meta', 'base', 'template', 'noscript', 'portal']);
/** Form controls could imitate the app or send data; only task-list checkboxes stay */
const FORM_CONTROLS = new Set(['form', 'button', 'input', 'select', 'textarea', 'option']);
const URL_PROPERTIES = ['href', 'src', 'xLinkHref', 'poster', 'action', 'formAction', 'data', 'cite', 'background'];
const SAFE_STYLE_RE = /^(?:color|background-color|text-align|text-decoration|font-(?:size|weight|style)|width|height|max-width|vertical-align|(?:margin|padding|border)(?:-[a-z]+)*)$/;

export function isSafeUrl(url: string): boolean {
  // Browsers ignore control characters and spaces inside the scheme
  const scheme = url.replace(/[\u0000-\u0020]/g, '').match(/^([a-z][a-z0-9+.-]*):/i)?.[1].toLowerCase();
  return !scheme || scheme.length === 1 || ['http', 'https', 'mailto', 'file', 'tel'].includes(scheme) || /^data:image\/(?:png|jpe?g|gif|webp|svg\+xml|avif|bmp);/i.test(url.trim());
}

const cleanStyle = (style: string) =>
  style
    .split(';')
    .filter((rule) => {
      const [property, ...value] = rule.split(':');
      return SAFE_STYLE_RE.test(property.trim().toLowerCase()) && !/url\(|expression|image|var\(/i.test(value.join(':'));
    })
    .join(';');

function cleanProperties(properties: Element['properties']) {
  for (const [name, value] of Object.entries(properties)) {
    const isUnsafe =
      /^on/i.test(name) ||
      ['srcDoc', 'srcSet', 'is', 'slot'].includes(name) ||
      (URL_PROPERTIES.includes(name) && !isSafeUrl(String(value)));
    if (isUnsafe) delete properties[name];
  }
  if (properties.style) properties.style = cleanStyle(String(properties.style));
}

/** Makes HTML written inside a Markdown document safe to show. Runs before KaTeX adds its own markup. */
export function rehypeSanitizeRaw() {
  return (tree: Root) => {
    visit(tree, 'element', (node, index, parent) => {
      const isCheckbox = node.tagName === 'input' && node.properties.type === 'checkbox';
      if (DROPPED.has(node.tagName) && parent && index !== undefined) {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
      if (FORM_CONTROLS.has(node.tagName) && !isCheckbox && parent && index !== undefined) {
        parent.children.splice(index, 1, ...(node.children as typeof parent.children));
        return [SKIP, index];
      }
      cleanProperties(node.properties);
    });
  };
}
