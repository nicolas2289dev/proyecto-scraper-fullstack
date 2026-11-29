package com.tesis.demo.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SupermercadoNameNormalizerTest {

    @Test
    void canonicalize_unificaVariantesDeChangoMasYComodin() {
        assertEquals("ChangoMás", SupermercadoNameNormalizer.canonicalize("ChangoMas"));
        assertEquals("ChangoMás", SupermercadoNameNormalizer.canonicalize("chango mas"));
        assertEquals("ChangoMás", SupermercadoNameNormalizer.canonicalize("masonline.com.ar"));
        assertEquals("Comodín en Casa", SupermercadoNameNormalizer.canonicalize("Comodin"));
    }

    @Test
    void areEquivalent_detectaVariantesDeChangoMasSinDuplicar() {
        assertTrue(SupermercadoNameNormalizer.areEquivalent("ChangoMás", "Chango Mas"));
        assertTrue(SupermercadoNameNormalizer.areEquivalent("ChangoMás", "masonline"));
        assertFalse(SupermercadoNameNormalizer.areEquivalent("ChangoMás", "Vea"));
    }

    @Test
    void canonicalizeYAreEquivalent_unificanVariantesDeCarrefour() {
        assertEquals("Carrefour", SupermercadoNameNormalizer.canonicalize("Carrefour Maxi"));
        assertEquals("Carrefour", SupermercadoNameNormalizer.canonicalize("Carrefour Market"));
        assertEquals("Carrefour", SupermercadoNameNormalizer.canonicalize("carrefour.com.ar"));
        assertTrue(SupermercadoNameNormalizer.areEquivalent("Carrefour", "Carrefour Maxi"));
        assertTrue(SupermercadoNameNormalizer.areEquivalent("Carrefour", "Carrefour Market"));
        assertFalse(SupermercadoNameNormalizer.areEquivalent("Carrefour", "Día"));
    }
}
