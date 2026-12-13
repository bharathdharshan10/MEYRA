export function formatBytes(bytes) {
  if (bytes == null || Number.isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

/** "2.4 MB · 18 pages" or "2.4 MB · PDF" — matches the file metadata style in the design system. */
export function formatFileMeta({ size, pages }) {
  const parts = [];
  if (size != null) parts.push(formatBytes(size));
  parts.push(pages ? `${pages} pages` : 'PDF');
  return parts.join(' · ');
}

export function getInitials(name, fallback = '') {
  const source = (name || fallback || '').trim();
  if (!source) return '?';
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : source.slice(0, 2);
  return letters.toUpperCase();
}

let counter = 0;
export function uid(prefix = 'id') {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

const DAY = 24 * 60 * 60 * 1000;

/** Groups conversations into Today / Yesterday / Previous 7 Days / Older (labels from the design). */
export function groupConversations(items) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const today = startOfToday.getTime();

  const groups = [
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Previous 7 Days', items: [] },
    { label: 'Older', items: [] },
  ];

  const sorted = [...items].sort(
    (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime(),
  );

  for (const item of sorted) {
    const t = item.updatedAt ? new Date(item.updatedAt).getTime() : NaN;
    if (Number.isNaN(t) || t >= today) groups[0].items.push(item);
    else if (t >= today - DAY) groups[1].items.push(item);
    else if (t >= today - 7 * DAY) groups[2].items.push(item);
    else groups[3].items.push(item);
  }
  return groups.filter((g) => g.items.length > 0);
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  }
}
