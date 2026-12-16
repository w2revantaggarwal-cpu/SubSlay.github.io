// Lightweight stack to guarantee Escape only closes the topmost open Modal/Drawer

const stack: symbol[] = [];

export function pushOverlay(id: symbol): void {
  if (!stack.includes(id)) {
    stack.push(id);
  }
}

export function removeOverlay(id: symbol): void {
  const index = stack.indexOf(id);
  if (index !== -1) {
    stack.splice(index, 1);
  }
}

export function isTopOverlay(id: symbol): boolean {
  return stack.length > 0 && stack[stack.length - 1] === id;
}
