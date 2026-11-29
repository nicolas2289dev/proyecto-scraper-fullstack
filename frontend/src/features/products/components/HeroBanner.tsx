import React from 'react';
import { Sparkles } from 'lucide-react';
import { ORDERED_SUPERMARKETS } from '@/shared/constants';
import '../styles/hero-banner.css';

export interface HeroBannerProps {
  className?: string;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ className = '' }) => {
  return (
    <section className={`hero-banner ${className}`.trim()} aria-label="Banner de bienvenida y ahorro">
      {/* Columna Izquierda: Información y propuesta de valor */}
      <div className="hero-banner-content">
        <div className="hero-badge">
          <Sparkles size={13} className="hero-badge-icon" />
          <span>AHORRÁ EN TUS COMPRAS</span>
        </div>

        <h1 className="hero-title">
          Compará precios en los principales supermercados
        </h1>

        <p className="hero-subtitle">
          Encontrá los mejores precios, agregá tus productos a la lista y ahorrá tiempo y dinero.
        </p>

        <div className="hero-stores-row">
          <span className="hero-stores-label">Comparando en:</span>
          {ORDERED_SUPERMARKETS.map((store) => (
            <div key={store.key} className="hero-store-pill" title={store.heroTitle}>
              <img
                src={store.logoSrc}
                alt={store.alt}
                className={`hero-store-logo hero-store-logo--${store.key}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
