/** Scrolls an element into view and flashes it briefly */
export function pulseElement(element: Element | null | undefined, block: ScrollLogicalPosition = 'start') {
  if (!element) return;
  element.scrollIntoView({ behavior: 'smooth', block });
  element.classList.remove('target-highlight');
  void (element as HTMLElement).offsetWidth; // restart the animation
  element.classList.add('target-highlight');
}
