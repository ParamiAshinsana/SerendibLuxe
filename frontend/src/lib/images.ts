const FALLBACK =
  'https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?auto=format&fit=crop&w=1600&q=80'

const BY_SLUG: Record<string, string> = {
  kandy: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1600&q=80',
  sigiriya: 'https://images.unsplash.com/photo-1580881977107-bf99912c08e0?auto=format&fit=crop&w=1600&q=80',
  ella: 'https://images.unsplash.com/photo-1596422846543-75c6d0786e04?auto=format&fit=crop&w=1600&q=80',
  'nuwara-eliya': 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1600&q=80',
  galle: 'https://images.unsplash.com/photo-1580881977101-26c2c6b5d0b3?auto=format&fit=crop&w=1600&q=80',
  colombo: 'https://images.unsplash.com/photo-1588668214407-6ace4b889b77?auto=format&fit=crop&w=1600&q=80',
  dambulla: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1600&q=80',
  mirissa: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80',
}

export function imageForSlug(slug?: string | null): string {
  if (!slug) {
    return FALLBACK
  }
  return BY_SLUG[slug.toLowerCase()] ?? `https://picsum.photos/seed/${encodeURIComponent(slug)}/1600/1000`
}

export function imageFallback(slug?: string | null): string {
  return `https://picsum.photos/seed/${encodeURIComponent(slug || 'sri-lanka')}/1600/1000`
}

export function imageForName(name?: string | null): string {
  if (!name) {
    return FALLBACK
  }
  return imageForSlug(name.toLowerCase().replace(/\s+/g, '-'))
}

export const heroImage = FALLBACK
