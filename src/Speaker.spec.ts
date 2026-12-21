import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Adapter } from './Adapter';
import { Deferred } from './Deferred';
import type { LanguageDetectorBackend } from './LanguageDetector';
import { Speaker } from './Speaker';
import { type BoundaryToken, type SentenceToken, TokenType, tokenize } from './Tokenizer';

const VOICES = [
    { name: 'Filipino', lang: 'fil-PH', localService: true, default: false, voiceURI: 'fil' },
    { name: 'Italian', lang: 'it-IT', localService: true, default: false, voiceURI: 'it' },
    { name: 'English', lang: 'en-US', localService: true, default: true, voiceURI: 'en' },
] as SpeechSynthesisVoice[];

/**
 * A detector that tells Italian and English apart by a few words.
 */
const backend: LanguageDetectorBackend = async (text) => {
    if (/\b(il|la|che|sul)\b/i.test(text)) {
        return [{ lang: 'it', confidence: 0.95 }];
    }
    if (/\b(the|and|on)\b/i.test(text)) {
        return [{ lang: 'en', confidence: 0.95 }];
    }
    if (/\b(der|und)\b/i.test(text)) {
        // there is no German voice.
        return [{ lang: 'de', confidence: 0.95 }];
    }
    return [{ lang: 'und', confidence: 1 }];
};

/**
 * Collect the tokens of an element the way the speaker groups them.
 */
function collect(container: HTMLElement) {
    const tokens: BoundaryToken[] = [];
    const sentencesMap = new Map<BoundaryToken, SentenceToken>();
    for (const token of tokenize(container, TokenType.ALL)) {
        if (token.type === TokenType.BOUNDARY) {
            tokens.push(token as BoundaryToken);
        } else if (token.type === TokenType.SENTENCE) {
            for (const child of (token as SentenceToken).tokens) {
                sentencesMap.set(child, token as SentenceToken);
            }
        }
    }
    return { tokens, sentencesMap };
}

/**
 * Detect the languages of the sentences of an element, as the speaker does before speaking a block.
 */
async function detect(speaker: Speaker, container: HTMLElement) {
    const { tokens, sentencesMap } = collect(container);
    const detected: Map<SentenceToken | null, string> = await (
        speaker as unknown as {
            detectLanguages(
                tokens: BoundaryToken[],
                sentencesMap: Map<BoundaryToken, SentenceToken>
            ): Promise<Map<SentenceToken | null, string>>;
        }
    ).detectLanguages(tokens, sentencesMap);
    return [...detected].map(([sentence, lang]) => [sentence?.tokens.map((token) => token.text).join(' '), lang]);
}

describe('speaker language detection', () => {
    let container: HTMLElement;
    beforeEach(() => {
        vi.spyOn(window.speechSynthesis, 'getVoices').mockReturnValue(VOICES);
        container = document.createElement('article');
        document.body.appendChild(container);
    });

    afterEach(() => {
        container.remove();
        vi.restoreAllMocks();
    });

    function capturePlayback() {
        const done = new Deferred();
        done.resolve();
        return vi.spyOn(Adapter.prototype, 'play').mockResolvedValue(done);
    }

    test('can cancel while detecting the first block', async () => {
        container.textContent = 'Il gatto dorme sul divano tutto il pomeriggio.';
        const entered = new Deferred();
        const release = new Deferred();
        const speaker = new Speaker(container, {
            detectLanguage: {
                backend: async () => {
                    entered.resolve();
                    await release.promise();
                    return [{ lang: 'it', confidence: 1 }];
                },
            },
        });
        const playback = capturePlayback();
        const canceled = vi.fn();
        speaker.on('cancel', canceled);
        const playing = speaker.play();
        await entered.promise();
        try {
            await speaker.cancel();
        } finally {
            release.resolve();
            await playing;
        }
        expect(canceled).toHaveBeenCalledTimes(1);
        expect(playback).not.toHaveBeenCalled();
    });

    test('queues a detected three-letter language unchanged', async () => {
        container.textContent = 'Ang bata ay nagbabasa ng isang magandang aklat.';
        const speaker = new Speaker(container, {
            detectLanguage: { backend: async () => [{ lang: 'fil', confidence: 1 }] },
        });
        const playback = capturePlayback();
        await speaker.play();
        expect(playback.mock.calls[0][0]?.[0].lang).toBe('fil');
    });

    test('speaks comparison symbols in the detected language', async () => {
        container.textContent = 'Il risultato del confronto è sempre 3 < 5.';
        const speaker = new Speaker(container, { lang: 'en', detectLanguage: { backend } });
        const playback = capturePlayback();
        await speaker.play();
        const utterance = playback.mock.calls[0][0]?.[0];
        expect(utterance?.lang).toBe('it');
        expect(utterance?.getText()).toContain('3 minore 5');
    });

    test('should not detect languages by default', async () => {
        container.innerHTML = '<p>Il gatto dorme sul divano tutto il pomeriggio.</p>';
        const speaker = new Speaker(container, { lang: 'en' });
        expect(await detect(speaker, container)).toEqual([]);
    });

    test('should detect the language of the sentences', async () => {
        container.innerHTML =
            '<p>Il gatto dorme sul divano tutto il pomeriggio. The cat sleeps on the sofa all afternoon.</p>';
        const speaker = new Speaker(container, { lang: 'en', detectLanguage: { backend } });
        expect(await detect(speaker, container)).toEqual([
            ['Il gatto dorme sul divano tutto il pomeriggio.', 'it'],
            ['The cat sleeps on the sofa all afternoon.', 'en'],
        ]);
    });

    test('should give short sentences the language of the block', async () => {
        container.innerHTML = '<p>Il gatto dorme sul divano tutto il pomeriggio. Dorme.</p>';
        const speaker = new Speaker(container, { lang: 'en', detectLanguage: { backend } });
        expect(await detect(speaker, container)).toEqual([
            ['Il gatto dorme sul divano tutto il pomeriggio.', 'it'],
            ['Dorme.', 'it'],
        ]);
    });

    test('should not detect text with a language set inside the root', async () => {
        container.innerHTML = '<p lang="it">Il gatto dorme sul divano tutto il pomeriggio.</p>';
        const backendSpy = vi.fn(backend);
        const speaker = new Speaker(container, { lang: 'en', detectLanguage: { backend: backendSpy } });
        expect(await detect(speaker, container)).toEqual([]);
        expect(backendSpy).not.toHaveBeenCalled();
    });

    test('should detect text with a language set outside the root', async () => {
        const wrapper = document.createElement('div');
        wrapper.lang = 'en';
        container.replaceWith(wrapper);
        wrapper.appendChild(container);
        container.innerHTML = '<p>Il gatto dorme sul divano tutto il pomeriggio.</p>';
        const speaker = new Speaker(container, { lang: 'en', detectLanguage: { backend } });
        expect(await detect(speaker, container)).toEqual([['Il gatto dorme sul divano tutto il pomeriggio.', 'it']]);
        wrapper.remove();
    });

    test('should not use languages without a voice', async () => {
        container.innerHTML = '<p>Der Hund und die Katze schlafen den ganzen Nachmittag.</p>';
        const speaker = new Speaker(container, { lang: 'en', detectLanguage: { backend } });
        expect(await detect(speaker, container)).toEqual([]);
    });
});
