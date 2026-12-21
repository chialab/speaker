import { afterEach, describe, expect, test, vi } from 'vitest';
import {
    builtInLanguageDetector,
    checkLanguageDetectorSupport,
    detectLanguage,
    getLanguageDetectorAvailability,
    type LanguageDetectorBackend,
} from './LanguageDetector';

const ITALIAN = 'Il gatto dorme sul divano tutto il pomeriggio.';

function stubBuiltInDetector(detect = vi.fn(async () => [{ detectedLanguage: 'it', confidence: 0.95 }])) {
    const create = vi.fn(async (_options?: { expectedInputLanguages?: string[] }) => ({ detect }));
    const availability = vi.fn(async () => 'available');
    vi.stubGlobal('LanguageDetector', { create, availability });
    return { create, availability, detect };
}

describe('language detector', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test('should use a custom backend', async () => {
        const backend: LanguageDetectorBackend = vi.fn(async () => [{ lang: 'it', confidence: 0.9 }]);
        expect(await detectLanguage(ITALIAN, { backend, expectedLanguages: ['it', 'en'] })).toBe('it');
        expect(backend).toHaveBeenCalledWith(ITALIAN, ['it', 'en']);
    });

    test('should not detect short texts', async () => {
        const backend: LanguageDetectorBackend = vi.fn(async () => [{ lang: 'it', confidence: 1 }]);
        expect(await detectLanguage('Il gatto dorme.', { backend })).toBeNull();
        expect(backend).not.toHaveBeenCalled();
        expect(await detectLanguage('Il gatto dorme.', { backend, minLength: 5 })).toBe('it');
    });

    test('should not use low confidence detections', async () => {
        const backend: LanguageDetectorBackend = async () => [{ lang: 'it', confidence: 0.6 }];
        expect(await detectLanguage(ITALIAN, { backend })).toBeNull();
        expect(await detectLanguage(ITALIAN, { backend, minConfidence: 0.5 })).toBe('it');
    });

    test('should not use undetermined languages', async () => {
        const backend: LanguageDetectorBackend = async () => [{ lang: 'und', confidence: 0.99 }];
        expect(await detectLanguage(ITALIAN, { backend })).toBeNull();
    });

    test('should not fail when the backend fails', async () => {
        const backend: LanguageDetectorBackend = async () => {
            throw new Error('Unavailable');
        };
        expect(await detectLanguage(ITALIAN, { backend })).toBeNull();
    });

    test('should report missing built-in support', async () => {
        vi.stubGlobal('LanguageDetector', undefined);
        expect(checkLanguageDetectorSupport()).toBe(false);
        expect(await getLanguageDetectorAvailability()).toBe('unavailable');
        expect(await builtInLanguageDetector(ITALIAN)).toEqual([]);
        expect(await detectLanguage(ITALIAN)).toBeNull();
    });

    test('should use the built-in detector', async () => {
        const { create, availability } = stubBuiltInDetector();
        expect(checkLanguageDetectorSupport()).toBe(true);
        expect(await getLanguageDetectorAvailability(['it-IT', 'en_US', 'it'])).toBe('available');
        expect(availability).toHaveBeenCalledWith({ expectedInputLanguages: ['en', 'it'] });
        expect(await detectLanguage(ITALIAN, { expectedLanguages: ['it-IT', 'en'] })).toBe('it');
        expect(create).toHaveBeenCalledWith({ expectedInputLanguages: ['en', 'it'] });
    });

    test('should reuse built-in detectors', async () => {
        const { create, detect } = stubBuiltInDetector();
        await detectLanguage(ITALIAN, { expectedLanguages: ['de'] });
        await detectLanguage(ITALIAN, { expectedLanguages: ['de-DE'] });
        expect(create).toHaveBeenCalledTimes(1);
        expect(detect).toHaveBeenCalledTimes(2);
    });

    test('should create a built-in detector without unsupported expected languages', async () => {
        const { create } = stubBuiltInDetector();
        create.mockImplementationOnce(async () => {
            throw new Error('Unsupported language');
        });
        expect(await detectLanguage(ITALIAN, { expectedLanguages: ['xx'] })).toBe('it');
        expect(create).toHaveBeenNthCalledWith(1, { expectedInputLanguages: ['xx'] });
        expect(create).toHaveBeenNthCalledWith(2, undefined);
    });
});
