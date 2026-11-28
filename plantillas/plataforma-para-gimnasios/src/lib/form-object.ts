/** Convierte campos con nombres como "faqs.0.q" en un objeto anidado ({ faqs: [{ q }] }). */
export function formToObject(fd: FormData, prefix = ""): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const [key, value] of fd.entries()) {
    if (typeof value !== "string" || key.startsWith("$ACTION") || (prefix && !key.startsWith(prefix))) continue;
    const path = (prefix ? key.slice(prefix.length) : key).split(".");
    let cur: Record<string, unknown> | unknown[] = root;
    path.forEach((part, i) => {
      const last = i === path.length - 1;
      const nextIsIndex = /^\d+$/.test(path[i + 1] ?? "");
      const k = /^\d+$/.test(part) ? Number(part) : part;
      const container = cur as Record<string | number, unknown>;
      if (last) container[k] = value;
      else {
        if (container[k] == null) container[k] = nextIsIndex ? [] : {};
        cur = container[k] as Record<string, unknown>;
      }
    });
  }
  const compact = (v: unknown): unknown => (Array.isArray(v) ? v.filter((x) => x != null).map(compact) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, compact(x)])) : v);
  return compact(root) as Record<string, unknown>;
}
