/**
 * A language detected for a text, with the confidence of the detection (from 0 to 1).
 */
export interface LanguageDetection {
    /**
     * The detected language, as a BCP 47 language tag.
     */
    lang: string;
    /**
     * The confidence of the detection, from 0 to 1.
     */
    confidence: number;
}

/**
 * A language detection backend: it ranks the languages of a text, the most likely first.
 * The built-in one uses the browser Language Detector API; others can wrap a library,
 * in order to detect languages where the API is missing (other browsers, Node).
 * @param text The text to detect.
 * @param expectedLanguages The languages the text is most likely written in, as a hint.
 * @returns The candidate languages, the most likely first.
 */
export type LanguageDetectorBackend = (text: string, expectedLanguages?: string[]) => Promise<LanguageDetection[]>;

/**
 * Language detection options.
 */
export interface DetectLanguageOptions {
    /**
     * The languages the text is most likely written in, as a hint for the detector.
     */
    expectedLanguages?: string[];
    /**
     * The minimum confidence of a detection to be used, from 0 to 1.
     * @default 0.8
     */
    minConfidence?: number;
    /**
     * The minimum number of letters of a text to be detected:
     * detectors are not reliable with words and very short phrases.
     * @default 20
     */
    minLength?: number;
    /**
     * The detection backend. Defaults to the browser Language Detector API.
     */
    backend?: LanguageDetectorBackend;
}

/**
 * The availability of the browser Language Detector API.
 */
export type LanguageDetectorAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable';

/**
 * The browser Language Detector API, as far as it is used here.
 * @see https://developer.mozilla.org/docs/Web/API/LanguageDetector
 */
interface BuiltInLanguageDetector {
    detect(text: string): Promise<{ detectedLanguage: string; confidence: number }[]>;
}

interface BuiltInLanguageDetectorConstructor {
    availability(options?: { expectedInputLanguages?: string[] }): Promise<LanguageDetectorAvailability>;
    create(options?: { expectedInputLanguages?: string[] }): Promise<BuiltInLanguageDetector>;
}

/**
 * The tag of an undetermined language.
 */
const UNDETERMINED = 'und';

/**
 * Get the browser Language Detector API, if any.
 * @returns The LanguageDetector constructor or null.
 */
function getBuiltInLanguageDetector(): BuiltInLanguageDetectorConstructor | null {
    const LanguageDetector = (globalThis as { LanguageDetector?: BuiltInLanguageDetectorConstructor }).LanguageDetector;
    if (
        LanguageDetector &&
        typeof LanguageDetector.create === 'function' &&
        typeof LanguageDetector.availability === 'function'
    ) {
        return LanguageDetector;
    }
    return null;
}

/**
 * Normalize a list of languages to their primary subtag, without duplicates.
 * The Language Detector API detects and expects languages by their primary subtag.
 * @param languages The languages to normalize.
 * @returns The normalized languages, sorted.
 */
function normalizeExpectedLanguages(languages: string[] = []): string[] {
    return [
        ...new Set(
            languages
                .map((language) => language.split(/[-_]/)[0].toLowerCase())
                .filter((language) => /^[a-z]{2,3}$/.test(language))
        ),
    ].sort();
}

/**
 * Check if the browser Language Detector API is available.
 * It does not check if its model has been downloaded: use `getLanguageDetectorAvailability` for that.
 * @returns True if the API exists.
 */
export function checkLanguageDetectorSupport(): boolean {
    return getBuiltInLanguageDetector() !== null;
}

/**
 * Get the availability of the browser Language Detector API.
 * A `downloadable` detector is downloaded at its first use, which requires a user activation (a click).
 * @param expectedLanguages The languages the texts will be written in.
 * @returns The availability of the detector.
 */
export async function getLanguageDetectorAvailability(
    expectedLanguages?: string[]
): Promise<LanguageDetectorAvailability> {
    const LanguageDetector = getBuiltInLanguageDetector();
    if (!LanguageDetector) {
        return 'unavailable';
    }

    const expectedInputLanguages = normalizeExpectedLanguages(expectedLanguages);
    try {
        return await LanguageDetector.availability(
            expectedInputLanguages.length ? { expectedInputLanguages } : undefined
        );
    } catch {
        return 'unavailable';
    }
}

/**
 * Detectors of the built-in API, by their expected languages.
 */
const BUILT_IN_DETECTORS = new Map<string, Promise<BuiltInLanguageDetector>>();

/**
 * Create a detector of the built-in API, or reuse one with the same expected languages.
 * Unsupported expected languages make the creation fail: then a detector without them is used.
 * @param LanguageDetector The built-in API.
 * @param expectedInputLanguages The normalized expected languages.
 * @returns A detector.
 */
function createBuiltInDetector(
    LanguageDetector: BuiltInLanguageDetectorConstructor,
    expectedInputLanguages: string[]
): Promise<BuiltInLanguageDetector> {
    const key = expectedInputLanguages.join(',');
    let detector = BUILT_IN_DETECTORS.get(key);
    if (!detector) {
        detector = LanguageDetector.create(
            expectedInputLanguages.length ? { expectedInputLanguages } : undefined
        ).catch((error) => {
            BUILT_IN_DETECTORS.delete(key);
            if (!expectedInputLanguages.length) {
                throw error;
            }
            return createBuiltInDetector(LanguageDetector, []);
        });
        BUILT_IN_DETECTORS.set(key, detector);
    }
    return detector;
}

/**
 * The language detection backend of the browser Language Detector API.
 * It resolves no candidate where the API is missing or unavailable.
 * @param text The text to detect.
 * @param expectedLanguages The languages the text is most likely written in.
 * @returns The candidate languages, the most likely first.
 */
export const builtInLanguageDetector: LanguageDetectorBackend = async (text, expectedLanguages) => {
    const LanguageDetector = getBuiltInLanguageDetector();
    if (!LanguageDetector) {
        return [];
    }

    try {
        const detector = await createBuiltInDetector(LanguageDetector, normalizeExpectedLanguages(expectedLanguages));
        const results = await detector.detect(text);
        return results.map(({ detectedLanguage, confidence }) => ({ lang: detectedLanguage, confidence }));
    } catch {
        return [];
    }
};

/**
 * Count the letters of a text.
 * @param text The text.
 * @returns The number of letters.
 */
function countLetters(text: string): number {
    return text.match(/\p{L}/gu)?.length ?? 0;
}

/**
 * Detect the language of a text.
 * It resolves a language only when the text is long enough and the detection confident enough:
 * a wrong language is worse than none, since the caller falls back to a known one.
 * @param text The text to detect.
 * @param options Detection options.
 * @returns The detected language, or null when it cannot be told reliably.
 */
export async function detectLanguage(text: string, options: DetectLanguageOptions = {}): Promise<string | null> {
    const { expectedLanguages, minConfidence = 0.8, minLength = 20, backend = builtInLanguageDetector } = options;
    const normalizedText = text.replace(/\s+/g, ' ').trim();
    if (countLetters(normalizedText) < minLength) {
        return null;
    }

    let results: LanguageDetection[];
    try {
        results = await backend(normalizedText, expectedLanguages);
    } catch {
        return null;
    }

    const [best] = results;
    if (!best?.lang || best.lang === UNDETERMINED || best.confidence < minConfidence) {
        return null;
    }

    return best.lang;
}
