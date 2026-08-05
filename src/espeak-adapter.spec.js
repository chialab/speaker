import { matchEspeakVoice } from '@chialab/speaker';
import { describe, expect, test } from 'vitest';

const VOICES = [
    { identifier: 'en-us', name: 'English (America)', languages: [{ priority: 1, name: 'en-us' }] },
    { identifier: 'en-us+f3', name: 'English (America) female', languages: [{ priority: 5, name: 'en-us' }] },
    { identifier: 'en-us+m3', name: 'English (America) male', languages: [{ priority: 5, name: 'en-us' }] },
    { identifier: 'it', name: 'Italian', languages: [{ priority: 5, name: 'it' }] },
];

describe('EspeakAdapter', () => {
    test('should match a voice by exact language', () => {
        const voice = matchEspeakVoice(VOICES, 'it-IT');
        expect(voice?.identifier).toBe('it');
    });

    test('should match a voice by short language', () => {
        const voice = matchEspeakVoice(VOICES, 'en');
        expect(voice?.identifier).toBe('en-us');
    });

    test('should return null when no voice matches the language', () => {
        const voice = matchEspeakVoice(VOICES, 'fr-FR');
        expect(voice).toBeNull();
    });

    test('should prefer an explicitly requested voice', () => {
        const voice = matchEspeakVoice(VOICES, 'en-US', null, ['en-us+m3']);
        expect(voice?.identifier).toBe('en-us+m3');
    });

    test('should match a voice by requested voice type', () => {
        const voice = matchEspeakVoice(VOICES, 'en-US', 'female');
        expect(voice?.identifier).toBe('en-us+f3');
    });
});
