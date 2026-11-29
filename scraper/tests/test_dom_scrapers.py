"""Tests unitarios para los parsers HTML/DOM de cada supermercado (sin red)."""
import unittest

from src.scrapers.carrefour_scraper import CarrefourScraper
from src.scrapers.changomas_scraper import ChangoMasScraper
from src.scrapers.comodinencasa_scraper import ComodinEncasaScraper
from src.scrapers.dia_scraper import DiaScraper
from src.scrapers.scraper_factory import ScraperFactory
from src.scrapers.vea_scraper import VeaScraper
from src.utils.normalizers import normalize_store_name


def _html_json_ld(titulo: str, precio: float, disponibilidad: str = "https://schema.org/InStock") -> str:
    """Genera un documento HTML mínimo con bloque JSON-LD de producto."""
    return f"""
    <html>
      <head>
        <script type="application/ld+json">
          {{
            "@context": "https://schema.org/",
            "@type": "Product",
            "name": "{titulo}",
            "image": ["https://cdn.ejemplo.com/img.jpg"],
            "offers": {{
              "@type": "Offer",
              "lowPrice": {precio},
              "price": {precio + 150},
              "availability": "{disponibilidad}"
            }}
          }}
        </script>
      </head>
      <body><h1>{titulo}</h1></body>
    </html>
    """


def _html_css_dom(titulo: str, precio_texto: str, img_url: str) -> str:
    """Genera un documento HTML sin JSON-LD para probar selectores CSS de respaldo."""
    return f"""
    <html>
      <body>
        <h1 class="product-name">{titulo}</h1>
        <div class="bestPrice"><span class="value">{precio_texto}</span></div>
        <img class="product-image" src="{img_url}" />
      </body>
    </html>
    """


class DomScrapersParseTest(unittest.TestCase):
    """Valida la extracción HTML (JSON-LD y selectores CSS) en los scrapers configurados."""

    SCRAPERS = [
        (ComodinEncasaScraper, "Comodín en Casa"),
        (DiaScraper, "Día Online"),
        (VeaScraper, "Vea"),
        (ChangoMasScraper, "ChangoMás"),
        (CarrefourScraper, "Carrefour"),
    ]

    def test_extrae_desde_json_ld_priorizando_low_price(self):
        html = _html_json_ld("Picadillo Swift De Carne x 90 Gr", 970.0)
        for scraper_cls, _ in self.SCRAPERS:
            with self.subTest(scraper=scraper_cls.__name__):
                res = scraper_cls().parse(html, "https://ejemplo.com/p")
                self.assertEqual("Picadillo Swift De Carne x 90 Gr", res["nombre"])
                self.assertEqual(970.0, res["precio"])
                self.assertTrue(res["disponible"])
                self.assertEqual("https://cdn.ejemplo.com/img.jpg", res["url_imagen"])

    def test_json_ld_out_of_stock_marca_no_disponible(self):
        html = _html_json_ld(
            "Picadillo De Carne Swift 90 Gr",
            1295.0,
            disponibilidad="https://schema.org/OutOfStock",
        )
        for scraper_cls, _ in self.SCRAPERS:
            with self.subTest(scraper=scraper_cls.__name__):
                res = scraper_cls().parse(html, "https://ejemplo.com/p")
                self.assertFalse(res["disponible"])
                self.assertEqual(1295.0, res["precio"])

    def test_fallback_selectores_css_cuando_falta_json_ld(self):
        html = _html_css_dom(
            "Picadillo Swift de Carne 90 Gr.",
            "$ 1.291,69",
            "https://cdn.ejemplo.com/fallback.png",
        )
        for scraper_cls, _ in self.SCRAPERS:
            with self.subTest(scraper=scraper_cls.__name__):
                res = scraper_cls().parse(html, "https://ejemplo.com/p")
                self.assertEqual("Picadillo Swift de Carne 90 Gr.", res["nombre"])
                self.assertAlmostEqual(1291.69, res["precio"], places=2)
                self.assertEqual("https://cdn.ejemplo.com/fallback.png", res["url_imagen"])

    def test_html_vacio_no_lanza_excepcion(self):
        for scraper_cls, expected_name in self.SCRAPERS:
            with self.subTest(scraper=scraper_cls.__name__):
                scraper = scraper_cls()
                self.assertEqual(expected_name, scraper.get_store_name())
                res = scraper.parse("<html><body></body></html>")
                self.assertIsNone(res["precio"])
                self.assertIsNone(res["nombre"])

    def test_changomas_factory_url_busqueda_y_alias(self):
        scraper = ScraperFactory.get_scraper("https://www.masonline.com.ar/")
        self.assertIsInstance(scraper, ChangoMasScraper)
        self.assertEqual("ChangoMás", scraper.get_store_name())
        self.assertEqual(
            "https://www.masonline.com.ar/arroz?_q=arroz&map=ft",
            scraper.get_search_url("https://www.masonline.com.ar/", "arroz"),
        )
        self.assertEqual("ChangoMás", normalize_store_name("chango mas"))
        self.assertEqual("ChangoMás", normalize_store_name("masonline.com.ar"))

    def test_carrefour_factory_url_busqueda_y_alias(self):
        scraper = ScraperFactory.get_scraper("https://www.carrefour.com.ar/")
        self.assertIsInstance(scraper, CarrefourScraper)
        self.assertEqual("Carrefour", scraper.get_store_name())
        self.assertEqual(
            "https://www.carrefour.com.ar/fideos?_q=fideos&fuzzy=0&map=ft&operator=and",
            scraper.get_search_url("https://www.carrefour.com.ar/", "fideos"),
        )
        self.assertEqual("Carrefour", normalize_store_name("Carrefour Maxi"))
        self.assertEqual("Carrefour", normalize_store_name("Carrefour Market"))
        self.assertEqual("Carrefour", normalize_store_name("carrefour.com.ar"))


if __name__ == "__main__":
    unittest.main()
