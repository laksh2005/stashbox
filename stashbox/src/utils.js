/**
 * Normalizes a raw tag string ("a, b,,c") into a clean, deduped,
 * comma-separated string ("a,b,c") used for storage and display.
 */
export function normalizeTags(rawTags) {
  if (!rawTags) return '';
  const list = String(rawTags)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const deduped = [...new Set(list)];
  return deduped.join(',');
}

export function tagsToArray(tagString) {
  if (!tagString) return [];
  return tagString.split(',').filter(Boolean);
}

/**
 * Escapes a user query for safe use inside an FTS5 MATCH expression.
 * Wraps each token in double quotes and appends `*` for prefix matching,
 * so partial words like "compr" still match "compress".
 */
export function buildFtsQuery(rawQuery) {
  const tokens = String(rawQuery)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => `"${t.replace(/"/g, '""')}"*`);
  return tokens.join(' ');
}
