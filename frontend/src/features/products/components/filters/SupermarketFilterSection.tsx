import React, { useMemo } from 'react';
import { Store, Check } from 'lucide-react';
import type { Supermercado } from '@/shared/types';
import { FilterAccordion } from './FilterAccordion';

const SUPERMARKET_DISPLAY_ORDER = ['carrefour', 'changomas', 'comodin', 'dia', 'vea'];

function getSupermarketOrderIndex(nombre: string): number {
  const normalized = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '');

  const index = SUPERMARKET_DISPLAY_ORDER.findIndex((key) =>
    normalized.includes(key)
  );
  return index === -1 ? SUPERMARKET_DISPLAY_ORDER.length : index;
}

interface SupermarketFilterSectionProps {
  supermarkets: Supermercado[];
  selectedSupermarketId: number | 'all';
  onSelectSupermarket: (val: number | 'all') => void;
}

export const SupermarketFilterSection: React.FC<SupermarketFilterSectionProps> = ({
  supermarkets,
  selectedSupermarketId,
  onSelectSupermarket,
}) => {
  const activeCount = selectedSupermarketId !== 'all' ? 1 : 0;

  const orderedSupermarkets = useMemo(() => {
    return [...supermarkets].sort((a, b) => {
      const orderDiff =
        getSupermarketOrderIndex(a.nombre) - getSupermarketOrderIndex(b.nombre);
      if (orderDiff !== 0) return orderDiff;
      return a.nombre.localeCompare(b.nombre, 'es');
    });
  }, [supermarkets]);

  return (
    <FilterAccordion
      id="filter-supermarkets"
      title="Supermercados"
      icon={<Store size={16} />}
      badge={activeCount > 0 ? activeCount : undefined}
      defaultOpen={true}
    >
      <div className="filter-supermarket-list">
        <label
          className={`filter-checkbox-item ${
            selectedSupermarketId === 'all' ? 'active' : ''
          }`}
        >
          <input
            type="radio"
            name="supermarket-filter"
            checked={selectedSupermarketId === 'all'}
            onChange={() => onSelectSupermarket('all')}
            className="filter-native-radio"
          />
          <span className="filter-custom-radio">
            {selectedSupermarketId === 'all' && <Check size={12} strokeWidth={3} />}
          </span>
          <span className="filter-item-label">Todos los supermercados</span>
        </label>

        {orderedSupermarkets.map((s) => {
          const isSelected = selectedSupermarketId === s.id;
          return (
            <label
              key={s.id}
              className={`filter-checkbox-item ${isSelected ? 'active' : ''}`}
            >
              <input
                type="radio"
                name="supermarket-filter"
                checked={isSelected}
                onChange={() => onSelectSupermarket(s.id)}
                className="filter-native-radio"
              />
              <span className="filter-custom-radio">
                {isSelected && <Check size={12} strokeWidth={3} />}
              </span>
              <span className="filter-item-label">{s.nombre}</span>
            </label>
          );
        })}
      </div>
    </FilterAccordion>
  );
};

export default SupermarketFilterSection;
