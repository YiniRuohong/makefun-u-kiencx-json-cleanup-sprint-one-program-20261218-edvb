export function count(value: number): string {
  return `${value} char${value === 1 ? "" : "s"}`;
}

export function shorten(text: string, max = 48): string {
  return text.length <= max ? text : `${text.slice(0, max - 3)}...`;
}

export function arrow(from: string, to: string): string {
  return `${from} -> ${to}`;
}