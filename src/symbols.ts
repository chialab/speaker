/**
 * Substitute symbols with spoken words using the given map.
 * @param text The text to substitute.
 * @param lang The language of the text.
 * @param map The map of symbols to spoken words.
 * @returns The substituted text.
 */
export function substituteSymbols(text: string, lang: string, map?: Record<string, Record<string, string>>): string {
    if (!map) {
        return text;
    }
    const normalizedLang = lang.split(/[-_]/)[0].toLowerCase();
    return map[normalizedLang]?.[text] ?? text;
}
