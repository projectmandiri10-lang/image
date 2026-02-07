function splitList(input: string): string[] {
  return input
    .split(/[\n,]+/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

function uniqCaseInsensitive(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function parseHashtags(input: string): string[] {
  const tags = splitList(input).map((t) => (t.startsWith("#") ? t : `#${t}`));
  return uniqCaseInsensitive(tags)
    .map((t) => t.replace(/[^#\w-]/g, ""))
    .filter((t) => t.length > 1)
    .slice(0, 20);
}

export function parseKeywords(input: string): string[] {
  const words = splitList(input);
  return uniqCaseInsensitive(words)
    .map((w) => w.replace(/[^\w\s-]/g, "").trim())
    .filter(Boolean)
    .slice(0, 50);
}

