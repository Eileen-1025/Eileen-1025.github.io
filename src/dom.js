export const $ = (selector, root = document) => root.querySelector(selector);
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
export function button(label, action, className) {
  const node = el('button', className, label);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}
export function picture(src, alt = '') {
  const node = el('img');
  node.src = src;
  node.alt = alt;
  node.draggable = false;
  return node;
}
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

