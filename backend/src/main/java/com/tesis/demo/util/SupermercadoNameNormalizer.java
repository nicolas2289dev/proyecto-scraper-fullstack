package com.tesis.demo.util;

import java.text.Normalizer;
import java.util.Locale;

public final class SupermercadoNameNormalizer {

    private SupermercadoNameNormalizer() {
    }

    public static String normalize(String value) {
        if (value == null) {
            return "";
        }

        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replace("&", " ")
                .replace("_", " ")
                .replaceAll("[^a-z0-9]+", " ")
                .trim();

        return normalized.replaceAll("\\s+", " ");
    }

    public static String canonicalize(String value) {
        String normalized = normalize(value);
        String canonical = resolveCanonicalName(normalized);
        if (canonical != null) {
            return canonical;
        }
        if (normalized.isBlank()) {
            return "";
        }
        return value == null ? "" : value.trim();
    }

    public static boolean areEquivalent(String left, String right) {
        String normalizedLeft = normalize(left);
        String normalizedRight = normalize(right);

        if (normalizedLeft.isBlank() || normalizedRight.isBlank()) {
            return false;
        }

        if (normalizedLeft.equals(normalizedRight)) {
            return true;
        }

        String canonicalLeft = resolveCanonicalName(normalizedLeft);
        String canonicalRight = resolveCanonicalName(normalizedRight);
        return canonicalLeft != null && canonicalLeft.equals(canonicalRight);
    }

    private static String resolveCanonicalName(String normalized) {
        if (normalized.startsWith("comodin")) {
            return "Comodín en Casa";
        }
        if (normalized.contains("changomas")
                || normalized.equals("chango mas")
                || normalized.contains("masonline")
                || normalized.contains("mas online")) {
            return "ChangoMás";
        }
        if (normalized.contains("carrefour")) {
            return "Carrefour";
        }
        return null;
    }
}
