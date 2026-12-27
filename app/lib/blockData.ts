/** Merchant picker values arrive as scalars, `{value|key|id}` or `{source_value}` arrays. */
export const scalar = (v: unknown): string => {
  if (Array.isArray(v)) return scalar(v[0]);
  if (v && typeof v === 'object') {
    const o = v as { value?: unknown; key?: unknown; id?: unknown; source_value?: unknown };
    if ('source_value' in o) return scalar(o.source_value);
    return scalar(o.value ?? o.key ?? o.id);
  }
  return v === null || v === undefined ? '' : String(v);
};

export const toIds = (v: unknown): number[] => {
  if (v && typeof v === 'object' && !Array.isArray(v) && 'source_value' in v) {
    return toIds((v as { source_value?: unknown }).source_value);
  }
  return (Array.isArray(v) ? v : v === null || v === undefined || v === '' ? [] : [v])
    .map((x) => Number(scalar(x)))
    .filter((id) => Number.isFinite(id) && id > 0);
};

/** A collection row may arrive flattened (`title`) or prefixed (`lookbook.title`). */
export const field = (item: Record<string, unknown> | undefined, name: string): unknown => {
  if (!item) return undefined;
  if (name in item) return item[name];
  if (`items.${name}` in item) return item[`items.${name}`];
  // Collection fields arrive prefixed by their collection id (`points.x`, `tabs.x`).
  const prefixed = Object.keys(item).find((key) => key.endsWith(`.${name}`));
  return prefixed ? item[prefixed] : undefined;
};

/** Tolerant percent parser: clamps to 0–100, default kept off the edges. */
export const percent = (value: unknown, fallback = 50): number => {
  const n = Number.parseFloat(scalar(value).replace('%', ''));
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : fallback;
};