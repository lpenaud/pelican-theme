export function* parentsTree(node: HTMLElement | null) {
  while (node !== null) {
    yield node;
    node = node.parentElement;
  }
}
