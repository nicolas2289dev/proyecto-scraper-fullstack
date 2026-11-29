import React from 'react';
import { X, ExternalLink, Clock, MapPin, Tag } from 'lucide-react';

interface SupermarketInfo {
  id: string;
  name: string;
  logo: string;
  description: string;
  hours: string;
  branches: string;
  promotions: string;
  website: string;
}

const SUPERMARKETS_INFO: Record<string, SupermarketInfo> = {
  comodin: {
    id: 'comodin',
    name: 'Comodín en Casa',
    logo: '/icons/icon-comodin.png',
    description: 'Cadena regional líder en el noroeste argentino con amplia cobertura en Jujuy y Salta.',
    hours: 'Lunes a Sábados: 08:30 - 21:30 hs | Domingos: 09:00 - 13:30 hs',
    branches: 'San Salvador de Jujuy, Palpalá, San Pedro, Perico, Salta Capital',
    promotions: 'Descuentos en carnes los martes y jueves, ofertas bancarias del 15% al 20%.',
    website: 'https://www.comodinencasa.com.ar',
  },
  dia: {
    id: 'dia',
    name: 'Supermercados Día',
    logo: '/icons/icon-dia.png',
    description: 'Tienda de proximidad y compras online con marcas propias y promociones Club Día.',
    hours: 'Lunes a Sábados: 08:00 - 21:00 hs | Domingos: 09:00 - 20:00 hs',
    branches: 'Cobertura nacional en principales centros urbanos',
    promotions: 'Cupones personalizados Club Día, 2x1 en productos seleccionados y marca propia.',
    website: 'https://diaonline.supermercadosdia.com.ar',
  },
  vea: {
    id: 'vea',
    name: 'Supermercados Vea',
    logo: '/icons/icon-vea-removebg-preview.png',
    description: 'Parte del grupo Cencosud, enfocado en precios accesibles y ofertas semanales Vea Ahorro.',
    hours: 'Lunes a Sábados: 08:30 - 21:30 hs | Domingos: 09:00 - 14:00 hs',
    branches: 'Presencia en Jujuy, Salta, Tucumán, Mendoza y región centro',
    promotions: 'Días Vea Ahorro, descuentos con Tarjeta Cencosud y ofertas por volumen.',
    website: 'https://www.vea.com.ar',
  },
  changomas: {
    id: 'changomas',
    name: 'ChangoMás',
    logo: '/icons/icon-changomas.png',
    description:
      'Cadena nacional de hipermercados y supermercados de GDN Argentina con amplia variedad de alimentos, bazar y tienda online MásOnline.',
    hours: 'Lunes a Domingos: 08:00 - 22:00 hs (San Pedro: Domingos hasta 14:00 hs)',
    branches: 'San Salvador de Jujuy (Av. Perón y Riobamba), San Pedro de Jujuy (San Gabriel 712)',
    promotions: 'Precios Insuperables, Club MásOnline, cuotas sin interés y descuentos bancarios semanales.',
    website: 'https://www.masonline.com.ar',
  },
  carrefour: {
    id: 'carrefour',
    name: 'Carrefour',
    logo: '/icons/icon-carrefour.png',
    description:
      'Cadena internacional con formatos Maxi y Market en San Salvador de Jujuy, compra mayorista/minorista sin mínimo y tienda online nacional.',
    hours: 'Lunes a Sábados: 07:00 - 21:00 hs | Domingos: 08:00 - 21:00 hs',
    branches: 'San Salvador de Jujuy: Ejército del Norte 1545 (Carrefour Maxi) y Av. 19 de Abril 151 (Market)',
    promotions: 'Precios Corajudos, descuentos Mi Carrefour, cuotas sin interés y promociones bancarias semanales.',
    website: 'https://www.carrefour.com.ar',
  },
};

interface SupermarketInfoModalProps {
  supermarketId: string | null;
  onClose: () => void;
}

export const SupermarketInfoModal: React.FC<SupermarketInfoModalProps> = ({
  supermarketId,
  onClose,
}) => {
  if (!supermarketId) return null;
  const info = SUPERMARKETS_INFO[supermarketId];
  if (!info) return null;

  return (
    <div className="super-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="super-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="super-modal-header">
          <div className="super-modal-brand">
            <div className="super-modal-logo-wrap">
              <img src={info.logo} alt={info.name} className="super-modal-logo" />
            </div>
            <div>
              <h3 className="super-modal-title">{info.name}</h3>
              <span className="super-modal-badge">Cadena Asociada</span>
            </div>
          </div>
          <button
            type="button"
            className="super-modal-close"
            onClick={onClose}
            aria-label="Cerrar ventana"
          >
            <X size={20} />
          </button>
        </div>

        <p className="super-modal-desc">{info.description}</p>

        <div className="super-modal-details">
          <div className="super-detail-row">
            <Clock className="super-detail-icon" size={18} />
            <div>
              <strong>Horarios habituales:</strong>
              <p>{info.hours}</p>
            </div>
          </div>

          <div className="super-detail-row">
            <MapPin className="super-detail-icon" size={18} />
            <div>
              <strong>Sucursales principales:</strong>
              <p>{info.branches}</p>
            </div>
          </div>

          <div className="super-detail-row">
            <Tag className="super-detail-icon" size={18} />
            <div>
              <strong>Beneficios habituales:</strong>
              <p>{info.promotions}</p>
            </div>
          </div>
        </div>

        <div className="super-modal-footer">
          <button type="button" className="super-modal-btn-close" onClick={onClose}>
            Cerrar
          </button>
          <a
            href={info.website}
            target="_blank"
            rel="noopener noreferrer"
            className="super-modal-btn-web"
          >
            <span>Ir a tienda oficial</span>
            <ExternalLink size={16} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default SupermarketInfoModal;
