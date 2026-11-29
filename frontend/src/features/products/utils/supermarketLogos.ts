export interface SupermarketMeta {
  name: string;
  logoUrl: string;
  alt: string;
}

/**
 * Obtiene el logotipo y metadatos oficiales del supermercado según su nombre.
 */
export function getSupermarketLogo(nombre?: string): SupermarketMeta | null {
  if (!nombre) return null;
  const n = nombre.toLowerCase();

  if (n.includes('comodin') || n.includes('comodín')) {
    return {
      name: 'Comodín',
      logoUrl: '/icons/icon-comodin.png',
      alt: 'Supermercado Comodín',
    };
  }

  if (n.includes('dia') || n.includes('día')) {
    return {
      name: 'Día',
      logoUrl: '/icons/icon-dia.png',
      alt: 'Supermercados Día',
    };
  }

  if (n.includes('vea')) {
    return {
      name: 'Vea',
      logoUrl: '/icons/icon-vea-removebg-preview.png',
      alt: 'Supermercados Vea',
    };
  }

  if (
    n.includes('changomas') ||
    n.includes('chango mas') ||
    n.includes('chango más') ||
    n.includes('changomás') ||
    n.includes('masonline')
  ) {
    return {
      name: 'ChangoMás',
      logoUrl: '/icons/icon-changomas.png',
      alt: 'Supermercado ChangoMás',
    };
  }

  if (n.includes('carrefour')) {
    return {
      name: 'Carrefour',
      logoUrl: '/icons/icon-carrefour.png',
      alt: 'Supermercado Carrefour',
    };
  }

  return null;
}
