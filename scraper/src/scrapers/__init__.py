from ..base_scraper import BaseScraper
from .generic_jsonld_scraper import GenericJsonLdScraper
from .scraper_factory import ScraperFactory
from .changomas_scraper import ChangoMasScraper
from .dia_scraper import DiaScraper
from .vea_scraper import VeaScraper

__all__ = [
    "BaseScraper",
    "GenericJsonLdScraper",
    "ScraperFactory",
    "ChangoMasScraper",
    "DiaScraper",
    "VeaScraper",
]

