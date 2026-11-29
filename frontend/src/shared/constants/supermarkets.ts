import type { Supermercado } from '@/shared/types';

export interface OrderedSupermarketMeta {
  key: 'carrefour' | 'changomas' | 'comodin' | 'dia' | 'vea';
  alt: string;
  logoSrc: string;
  heroTitle: string;
  navbarTitle: string;
  aliases: readonly string[];
}

/**
 * Orden oficial compartido entre Navbar, HeroBanner y filtros del catálogo:
 * Carrefour -> ChangoMás -> Comodín -> Día -> Vea.
 */
export const ORDERED_SUPERMARKETS: readonly OrderedSupermarketMeta[] = [
  {
    key: 'carrefour',
    alt: 'Carrefour',
    logoSrc: '/icons/icon-carrefour.png',
    heroTitle: 'Supermercado Carrefour',
    navbarTitle: 'Ver información de Supermercado Carrefour',
    aliases: ['carrefour'],
  },
  {
    key: 'changomas',
    alt: 'ChangoMás',
    logoSrc: '/icons/icon-changomas.png',
    heroTitle: 'Supermercado ChangoMás',
    navbarTitle: 'Ver información de Supermercado ChangoMás',
    aliases: ['changomas', 'masonline'],
  },
  {
    key: 'comodin',
    alt: 'Comodín',
    logoSrc: '/icons/icon-comodin.png',
    heroTitle: 'Supermercado Comodín',
    navbarTitle: 'Ver información de Comodín en Casa',
    aliases: ['comodin'],
  },
  {
    key: 'dia',
    alt: 'Día',
    logoSrc: '/icons/icon-dia.png',
    heroTitle: 'Supermercado Día',
    navbarTitle: 'Ver información de Supermercados Día',
    aliases: ['dia'],
  },
  {
    key: 'vea',
    alt: 'Vea',
    logoSrc: '/icons/icon-vea-removebg-preview.png',
    heroTitle: 'Supermercado Vea',
    navbarTitle: 'Ver información de Supermercados Vea',
    aliases: ['vea'],
  },
] as const;

export type SupermarketKey = OrderedSupermarketMeta['key'];

export const SUPERMARKET_DISPLAY_ORDER: readonly SupermarketKey[] =
  ORDERED_SUPERMARKETS.map((store) => store.key);

function normalizeWords(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchesAlias(words: string, compact: string, alias: string): boolean {
  if (alias === 'dia') {
    return (
      /\bdia\b/.test(words) ||
      compact.includes('diaonline') ||
      compact.includes('supermercadosdia')
    );
  }
  return compact.includes(alias);
}

/**
 * Devuelve el índice de prioridad visual según ORDERED_SUPERMARKETS.
 */
export function getSupermarketOrderIndex(nombre: string): number {
  const words = normalizeWords(nombre);
  const compact = words.replace(/\s+/g, '');
  const index = ORDERED_SUPERMARKETS.findIndex((store) =>
    store.aliases.some((alias) => matchesAlias(words, compact, alias))
  );
  return index === -1 ? ORDERED_SUPERMARKETS.length : index;
}

/**
 * Ordena una colección de supermercados según SUPERMARKET_DISPLAY_ORDER,
 * usando orden alfabético en español como desempate para altas futuras.
 */
export function sortSupermarketsByDisplayOrder(
  supermarkets: readonly Supermercado[]
): Supermercado[] {
  return [...supermarkets].sort((a, b) => {
    const orderDiff =
      getSupermarketOrderIndex(a.nombre) - getSupermarketOrderIndex(b.nombre);
    if (orderDiff !== 0) return orderDiff;
    return a.nombre.localeCompare(b.nombre, 'es');
  });
}
