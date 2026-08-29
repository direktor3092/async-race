type ElementProps<K extends keyof HTMLElementTagNameMap> =
  Partial<Omit<HTMLElementTagNameMap[K], 'style'>> &
  { style?: string | Partial<CSSStyleDeclaration> } & {
    children?: (Node | string)[];
  };

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: ElementProps<K> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);

  for (const [key, value] of Object.entries(props)) {
    if (key === 'children') continue;
    if (key.startsWith('on') && typeof value === 'function') {
      element.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
    } else if (key === 'style') {
      if (typeof value === 'string') {
        element.style.cssText = value;
      } else if (value && typeof value === 'object') {
        Object.assign(element.style, value);
      }
    } else {
      (element as any)[key] = value;
    }
  }

  const allChildren = props.children ? [...props.children, ...children] : children;
  element.append(...allChildren);
  return element;
}