import { getTextareaLineHeight } from '../components/editor/editorMetrics';

const COPIED_STYLES = [
  'direction', 'boxSizing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize', 'fontSizeAdjust', 'lineHeight',
  'fontFamily', 'textAlign', 'textTransform', 'textIndent', 'letterSpacing', 'wordSpacing', 'tabSize',
] as const;

/** Viewport position of a character in a textarea, measured with an off-screen copy of its text */
export function getCaretCoordinates(textarea: HTMLTextAreaElement, position: number) {
  const computed = window.getComputedStyle(textarea);
  const mirror = document.createElement('div');
  COPIED_STYLES.forEach((name) => (mirror.style[name] = computed[name]));
  Object.assign(mirror.style, {
    position: 'absolute',
    visibility: 'hidden',
    whiteSpace: textarea.wrap === 'off' ? 'pre' : 'pre-wrap',
    overflowWrap: 'break-word',
    width: `${textarea.clientWidth}px`,
  });
  mirror.textContent = textarea.value.slice(0, position);
  const caret = document.createElement('span');
  // The rest of the line decides where the browser wraps the word at the caret
  caret.textContent = textarea.value.slice(position).split('\n', 1)[0] || '.';
  mirror.appendChild(caret);
  document.body.appendChild(mirror);

  const rect = textarea.getBoundingClientRect();
  const top = rect.top + caret.offsetTop - textarea.scrollTop;
  const left = rect.left + caret.offsetLeft - textarea.scrollLeft;
  mirror.remove();
  return { top, left, lineHeight: getTextareaLineHeight(textarea) };
}
