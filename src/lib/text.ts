export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5) return 'Still dancing';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export const scriptGlyph: Record<'Kannada' | 'Tamil' | 'Telugu' | 'Sanskrit', string> = {
  Kannada: 'ಕ',
  Tamil: 'த',
  Telugu: 'తె',
  Sanskrit: 'सं',
};

/** Lowercase and strip diacritics so "lakṣmī" matches "lakshmi"-style typing. */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ṣ|ś/g, 's');
