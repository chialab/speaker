import { Deferred } from './Deferred';
import type { SpeechAdapter } from './SpeechAdapter';
import type { BoundaryToken } from './Tokenizer';
import type { Utterance } from './Utterance';

/**
 * The sample rate (in Hz) of the audio synthesized by eSpeak NG.
 */
const SAMPLE_RATE = 22050;

/**
 * Interval (in milliseconds) used to poll the audio context clock in order to trigger boundary events.
 */
const BOUNDARY_POLL_INTERVAL = 30;

/**
 * A voice exposed by eSpeak NG.
 */
export interface EspeakVoiceEntry {
    identifier: string;
    name: string;
    languages: { priority: number; name: string }[];
}

/**
 * The type of an eSpeak NG synthesis event.
 */
export type EspeakEventType =
    | 'sentence'
    | 'word'
    | 'phoneme'
    | 'end'
    | 'mark'
    | 'play'
    | 'msg_terminated'
    | 'list_terminated'
    | 'samplerate';

/**
 * A synthesis event emitted by eSpeak NG while generating audio samples.
 */
export interface EspeakEvent {
    type: EspeakEventType;
    audio_position: number;
    text_position: number;
    word_length: number;
    id?: string | number;
}

/**
 * The eSpeak NG worker instance exposed by the `@echogarden/espeak-ng-emscripten` module.
 */
interface EspeakWorker {
    set_voice(identifier: string): void;
    set_rate(rate: number): void;
    set_pitch(pitch: number): void;
    set_range(range: number): void;
    setVolume(volume: number): void;
    list_voices(): EspeakVoiceEntry[];
    synthesize(text: string, onChunk: (samples: Int16Array, events: EspeakEvent[]) => void): void;
}

/**
 * The Emscripten module exposed by `@echogarden/espeak-ng-emscripten`.
 */
interface EspeakModule {
    eSpeakNGWorker: new () => EspeakWorker | Promise<EspeakWorker>;
}

/**
 * The factory function exported by `@echogarden/espeak-ng-emscripten`.
 */
export type EspeakModuleFactory = (moduleOverrides?: Record<string, unknown>) => Promise<EspeakModule>;

/**
 * eSpeak NG adapter options.
 */
export interface EspeakAdapterOptions {
    /**
     * A function that resolves the `@echogarden/espeak-ng-emscripten` module factory.
     * Override it to customize how the (optional, ~24MB) WASM module is loaded by your bundler.
     */
    loadModule?: () => Promise<EspeakModuleFactory>;
}

/**
 * Check if the eSpeak NG adapter can run in the current environment.
 * @returns True if the Web Audio API is available.
 */
export function checkEspeakSupport(): boolean {
    return (
        typeof window !== 'undefined' &&
        (typeof AudioContext !== 'undefined' ||
            typeof (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext !== 'undefined')
    );
}

/**
 * Match a voice for the requested language among the voices exposed by eSpeak NG.
 * @param voices The list of available eSpeak NG voices.
 * @param requestedLang The requested language.
 * @param requestedVoiceType The requested voice type (e.g. `male` or `female`).
 * @param requestedVoices The requested voices identifiers or names.
 * @returns The matched voice, if any.
 */
export function matchEspeakVoice(
    voices: EspeakVoiceEntry[],
    requestedLang: string,
    requestedVoiceType?: string | null,
    requestedVoices?: string[] | null
): EspeakVoiceEntry | null {
    const normalizedLang = requestedLang.toLowerCase().replace('_', '-');
    const shortLang = normalizedLang.split('-')[0];
    const availableVoices = voices.filter((voice) =>
        voice.languages.some((language) => {
            const voiceLang = language.name.toLowerCase().replace('_', '-');
            return voiceLang === normalizedLang || voiceLang.split('-')[0] === shortLang;
        })
    );

    if (!availableVoices.length) {
        return null;
    }

    if (requestedVoices?.length) {
        const voice = availableVoices.find(
            (voice) => requestedVoices.includes(voice.identifier) || requestedVoices.includes(voice.name)
        );
        if (voice) {
            return voice;
        }
    }

    const genderSuffix = requestedVoiceType === 'male' ? '+m' : requestedVoiceType === 'female' ? '+f' : null;
    if (genderSuffix) {
        const voice = availableVoices.find((voice) => voice.identifier.includes(genderSuffix));
        if (voice) {
            return voice;
        }
    }

    return availableVoices[0] as EspeakVoiceEntry;
}

/**
 * Convert 16-bit PCM samples to Float32 samples usable in a Web Audio `AudioBuffer`.
 * @param samples The 16-bit PCM samples.
 * @returns Float32 samples in the [-1, 1] range.
 */
function int16ToFloat32(samples: Int16Array): Float32Array {
    const result = new Float32Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
        const sample = samples[i] as number;
        result[i] = sample < 0 ? sample / 0x8000 : sample / 0x7fff;
    }
    return result;
}

/**
 * Lazily import the eSpeak NG WASM module.
 * It is not listed as a direct dependency of this package so that consumers only download it
 * when they actually import and use the `EspeakAdapter`.
 * @returns The eSpeak NG module factory.
 */
function loadEspeakModuleFactory(): Promise<EspeakModuleFactory> {
    return import('@echogarden/espeak-ng-emscripten').then(
        (module) => module.default as unknown as EspeakModuleFactory
    );
}

let workerPromise: Promise<EspeakWorker> | null = null;

/**
 * Lazily instantiate the eSpeak NG worker. The worker is shared across every `EspeakAdapter` instance,
 * mirroring the browser's single, global `speechSynthesis` object.
 * @param loadModule A function that resolves the eSpeak NG module factory.
 * @returns The eSpeak NG worker instance.
 */
function getWorker(loadModule: () => Promise<EspeakModuleFactory>): Promise<EspeakWorker> {
    if (!workerPromise) {
        workerPromise = loadModule()
            .then((createModule) => createModule())
            .then((module) => new module.eSpeakNGWorker());
    }
    return workerPromise;
}

/**
 * A Text2Speech adapter which uses eSpeak NG compiled to WebAssembly instead of the native browser
 * SpeechSynthesis API. It exposes the same `SpeechAdapter` surface as `Adapter`, so it can be passed
 * to the `Speaker` constructor via the `adapter` option as a drop-in replacement.
 *
 * It requires the optional `@echogarden/espeak-ng-emscripten` peer dependency to be installed.
 */
export class EspeakAdapter implements SpeechAdapter {
    #loadModule: () => Promise<EspeakModuleFactory>;
    #queue: Utterance[] | null = null;
    #playbackDeferred: Deferred | null = null;
    #audioContext: AudioContext | null = null;
    #sourceNode: AudioBufferSourceNode | null = null;
    #boundaryTimer: ReturnType<typeof setInterval> | null = null;

    /**
     * Create an EspeakAdapter instance.
     * @param options eSpeak NG adapter options.
     */
    constructor(options: EspeakAdapterOptions = {}) {
        this.#loadModule = options.loadModule || loadEspeakModuleFactory;
    }

    /**
     * Flag for active speech.
     */
    get active(): boolean {
        return !!this.#playbackDeferred;
    }

    /**
     * Get the pause state of the adapter.
     */
    get paused(): boolean {
        return this.#audioContext?.state === 'suspended';
    }

    /**
     * Cancel the current speaking.
     */
    async cancel(resolvePromise = false): Promise<void> {
        this.#clearBoundaryTimer();
        this.#stopSource();
        this.#queue = null;

        const audioContext = this.#audioContext;
        this.#audioContext = null;
        if (audioContext && audioContext.state !== 'closed') {
            await audioContext.close();
        }

        if (this.#playbackDeferred) {
            if (resolvePromise) {
                this.#playbackDeferred.resolve();
            } else {
                this.#playbackDeferred.reject(new Error('Canceled'));
            }
        }
        this.#playbackDeferred = null;
    }

    /**
     * Pause the current speaking.
     */
    async pause(): Promise<void> {
        if (this.#audioContext && this.#audioContext.state === 'running') {
            await this.#audioContext.suspend();
        }
    }

    /**
     * Start or resume a speaking.
     * @param utterances A list of utterances to speak.
     */
    async play(utterances?: Utterance[]): Promise<Deferred> {
        if (!utterances && this.#queue) {
            const deferred = this.#playbackDeferred as Deferred;
            if (this.#audioContext && this.#audioContext.state === 'suspended') {
                await this.#audioContext.resume();
            }
            return deferred;
        }

        if (this.active) {
            await this.cancel();
        }

        const deferred = new Deferred();
        this.#playbackDeferred = deferred;
        const queue = utterances || [];
        this.#queue = queue;

        if (!queue.length) {
            deferred.resolve();
            return deferred;
        }

        this.#audioContext = new AudioContext({ sampleRate: SAMPLE_RATE });

        try {
            await this.#playUtterance(queue[0] as Utterance, queue);
        } catch (err) {
            deferred.reject(err as Error);
            throw err;
        }

        return deferred;
    }

    /**
     * Check if a token can be spoken by the adapter.
     * @param token The token to check.
     */
    canSpeech(token: BoundaryToken): boolean {
        return !token.startNode.parentElement?.closest('math, [data-mathml]');
    }

    /**
     * Synthesize and play an utterance, then chain to the next one in the queue.
     * @param utterance The utterance to speak.
     * @param queue The list of utterances queued.
     */
    async #playUtterance(utterance: Utterance, queue: Utterance[]): Promise<void> {
        const audioContext = this.#audioContext;
        if (!audioContext) {
            return;
        }

        const worker = await getWorker(this.#loadModule);
        if (this.#audioContext !== audioContext) {
            // canceled while loading the eSpeak NG worker.
            return;
        }

        const voices = worker.list_voices();
        const voice = matchEspeakVoice(voices, utterance.lang, utterance.voiceType, utterance.voices?.split(','));
        if (!voice) {
            return this.onUtteranceEnd(utterance, queue);
        }

        worker.set_voice(voice.identifier);

        const chunks: Float32Array[] = [];
        const events: EspeakEvent[] = [];
        worker.synthesize(utterance.getText(), (samples, chunkEvents) => {
            if (samples?.length) {
                chunks.push(int16ToFloat32(samples));
            }
            events.push(...chunkEvents);
        });

        if (this.#audioContext !== audioContext) {
            // canceled while synthesizing.
            return;
        }

        const length = chunks.reduce((total, chunk) => total + chunk.length, 0);
        const audioBuffer = audioContext.createBuffer(1, Math.max(length, 1), SAMPLE_RATE);
        const channel = audioBuffer.getChannelData(0);
        let offset = 0;
        for (const chunk of chunks) {
            channel.set(chunk, offset);
            offset += chunk.length;
        }

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = utterance.rate;
        source.connect(audioContext.destination);
        source.onended = () => this.onUtteranceEnd(utterance, queue);

        this.#sourceNode = source;

        const startContextTime = audioContext.currentTime;
        source.start();

        await utterance.start();
        if (this.#audioContext !== audioContext) {
            // canceled while triggering the start event.
            return;
        }

        this.#scheduleBoundaries(utterance, events, audioContext, startContextTime, source.playbackRate.value);
    }

    /**
     * Poll the audio context clock and trigger boundary events as playback reaches each word.
     * @param utterance The utterance being spoken.
     * @param events The synthesis events collected for the utterance.
     * @param audioContext The audio context driving the playback clock.
     * @param startContextTime The audio context time at which playback of the utterance started.
     * @param playbackRate The playback rate applied to the audio source.
     */
    #scheduleBoundaries(
        utterance: Utterance,
        events: EspeakEvent[],
        audioContext: AudioContext,
        startContextTime: number,
        playbackRate: number
    ): void {
        this.#clearBoundaryTimer();

        const wordEvents = events.filter((event) => event.type === 'word');
        let index = 0;

        this.#boundaryTimer = setInterval(() => {
            const elapsedMs = (audioContext.currentTime - startContextTime) * playbackRate * 1000;
            while (index < wordEvents.length && (wordEvents[index] as EspeakEvent).audio_position <= elapsedMs) {
                const event = wordEvents[index] as EspeakEvent;
                const charIndex = Math.max(event.text_position - 1, 0);
                const token = utterance.getToken(charIndex);
                if (token) {
                    utterance.boundary(token);
                }
                index++;
            }
            if (index >= wordEvents.length) {
                this.#clearBoundaryTimer();
            }
        }, BOUNDARY_POLL_INTERVAL);
    }

    /**
     * Clear the boundary polling timer, if any.
     */
    #clearBoundaryTimer(): void {
        if (this.#boundaryTimer !== null) {
            clearInterval(this.#boundaryTimer);
            this.#boundaryTimer = null;
        }
    }

    /**
     * Stop and detach the current audio source node, if any.
     */
    #stopSource(): void {
        const source = this.#sourceNode;
        this.#sourceNode = null;
        if (!source) {
            return;
        }
        source.onended = null;
        try {
            source.stop();
        } catch {
            //
        }
    }

    /**
     * Utterance ended hook.
     * @param utterance The ended utterance.
     * @param queue The list of utterances queued.
     */
    private async onUtteranceEnd(utterance: Utterance, queue: Utterance[]): Promise<void> {
        if (utterance.ended) {
            return;
        }

        this.#clearBoundaryTimer();
        await utterance.end();

        const index = queue.indexOf(utterance);
        if (index < queue.length - 1) {
            await this.#playUtterance(queue[index + 1] as Utterance, queue);
            return;
        }

        this.#playbackDeferred?.resolve();
        this.#playbackDeferred = null;
    }
}
