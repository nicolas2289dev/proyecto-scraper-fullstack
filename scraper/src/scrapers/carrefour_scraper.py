import json
import logging
from typing import Any, Dict, Optional
from urllib.parse import quote
from bs4 import BeautifulSoup

from ..base_scraper import BaseScraper
from ..utils.normalizers import clean_price, normalize_store_name

logger = logging.getLogger(__name__)


class CarrefourScraper(BaseScraper):
    """Scraper específico para Carrefour Argentina (VTEX IO)."""

    def get_store_name(self) -> str:
        """Retorna el nombre canónico de la cadena."""
        return normalize_store_name("Carrefour")

    def get_search_url(self, url_base: str, query: str) -> str:
        """Construye la URL de búsqueda VTEX IO usada por carrefour.com.ar."""
        encoded_query = quote(query.strip())
        return f"{url_base.rstrip('/')}/{encoded_query}?_q={encoded_query}&fuzzy=0&map=ft&operator=and"

    def parse(self, html: str, product_url: Optional[str] = None) -> Dict[str, Any]:
        """Extrae título, precio, disponibilidad e imagen desde HTML de Carrefour."""
        soup = BeautifulSoup(html, "html.parser")
        logger.info(f"[{self.get_store_name()}] Parseando página: {product_url}")

        json_ld_result = self._parse_json_ld(soup)
        if json_ld_result is not None:
            return json_ld_result

        logger.info(f"[{self.get_store_name()}] Usando selectores CSS de respaldo")
        return self._parse_css_fallback(soup)

    def _parse_json_ld(self, soup: BeautifulSoup) -> Optional[Dict[str, Any]]:
        """Intenta extraer el producto desde bloques Schema.org JSON-LD."""
        for tag in soup.find_all("script", type="application/ld+json"):
            tag_content = (tag.string or "").strip()
            if not tag_content:
                continue
            try:
                data = json.loads(tag_content)
            except (json.JSONDecodeError, TypeError, ValueError) as exc:
                logger.debug(f"[{self.get_store_name()}] JSON-LD error: {exc}")
                continue

            items = data if isinstance(data, list) else [data]
            for item in items:
                if not isinstance(item, dict) or item.get("@type") != "Product":
                    continue
                result = self._extract_product_from_json_ld(item)
                if result is not None:
                    return result
        return None

    def _extract_product_from_json_ld(self, item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Mapea un bloque Product de JSON-LD al contrato estándar del scraper."""
        offers = item.get("offers", {})
        offer = offers[0] if isinstance(offers, list) and offers else (offers if isinstance(offers, dict) else {})
        raw_price = offer.get("lowPrice") or offer.get("price")
        if raw_price is None:
            return None

        try:
            precio = float(raw_price)
        except (TypeError, ValueError):
            precio = clean_price(str(raw_price))

        if not precio:
            return None

        availability = offer.get("availability")
        disponible = (
            "InStock" in availability or "OutOfStock" not in availability
            if isinstance(availability, str)
            else True
        )
        image = item.get("image")
        url_imagen = image[0] if isinstance(image, list) and image else image
        nombre = item.get("name")

        logger.info(f"[{self.get_store_name()}] JSON-LD OK: {nombre} - ${precio}")
        return {
            "precio": precio,
            "disponible": disponible,
            "nombre": nombre,
            "url_imagen": url_imagen,
        }

    def _parse_css_fallback(self, soup: BeautifulSoup) -> Dict[str, Any]:
        """Extrae datos desde selectores CSS VTEX IO cuando falta JSON-LD."""
        nombre = None
        for selector in [
            "h1[class*='product']",
            "h2[class*='product']",
            "[class*='product-name']",
            "[class*='productName']",
            "[class*='productBrand']",
        ]:
            el = soup.select_one(selector)
            if el and el.text.strip():
                nombre = el.text.strip()
                break

        precio = None
        for selector in [
            ".sellingPrice .value",
            ".bestPrice .value",
            ".offer-price",
            "[class*='sellingPrice']",
            "[class*='bestPrice']",
            "[class*='selling-price']",
            "[class*='best-price']",
        ]:
            el = soup.select_one(selector)
            if el and el.text.strip():
                precio = clean_price(el.text.strip())
                if precio:
                    break

        url_imagen = None
        for selector in [
            "img[class*='product']",
            "#product-image",
            "[class*='product-image'] img",
        ]:
            el = soup.select_one(selector)
            if el and el.get("src"):
                url_imagen = el.get("src")
                break

        return {
            "precio": precio,
            "disponible": True,
            "nombre": nombre,
            "url_imagen": url_imagen,
        }
