import { checkSupport, type HighlighterOptions, Speaker, type SpeakerOptions } from '@chialab/speaker';
import { type MaybeRefOrGetter, onBeforeUnmount, onMounted, type Ref, ref, shallowRef, toValue } from 'vue';

export type SpeakerStatus = 'idle' | 'loading' | 'playing' | 'paused';

export interface SpeakerLogEntry {
    id: number;
    type: string;
    detail: string;
}

export interface UseSpeakerOptions {
    /**
     * Options for the Speaker instance.
     */
    speaker?: MaybeRefOrGetter<Partial<SpeakerOptions> | undefined>;
    /**
     * Options for the highlighter, `false` to disable it.
     */
    highlighter?: MaybeRefOrGetter<HighlighterOptions | false | undefined>;
    /**
     * Keep a log of the events dispatched by the speaker.
     */
    log?: boolean;
}

/**
 * Speech synthesis is a single queue for the whole page: only one speaker can talk at a time.
 */
let activeSpeaker: Speaker | null = null;

/**
 * Bind a Speaker to an element and expose its state to Vue.
 * @param target The element to read.
 * @param options Speaker, highlighter and log options.
 */
export function useSpeaker(target: Ref<HTMLElement | null>, options: UseSpeakerOptions = {}) {
    const supported = ref(true);
    const status = ref<SpeakerStatus>('idle');
    const rate = ref(1);
    const error = ref<string | null>(null);
    const word = ref<string | null>(null);
    const log = ref<SpeakerLogEntry[]>([]);
    const speaker = shallowRef<Speaker | null>(null);

    let logId = 0;
    const record = (type: string, detail = '') => {
        if (!options.log) {
            return;
        }
        log.value = [{ id: ++logId, type, detail }, ...log.value].slice(0, 100);
    };

    /**
     * Create a new Speaker for every reading, so that changes to the options
     * and to the highlighter are applied at the next play.
     */
    const createSpeaker = (root: HTMLElement) => {
        const instance = new Speaker(root, {
            ...toValue(options.speaker),
            rate: rate.value,
        });

        const highlighter = toValue(options.highlighter);
        if (highlighter !== false) {
            instance.setupHighlighter(highlighter ?? { sentences: true, boundaries: true });
        }

        const reset = () => {
            status.value = 'idle';
            word.value = null;
        };

        // ignore the events of a speaker that has been replaced by a newer one.
        const isCurrent = () => speaker.value === instance;

        instance.on('loading', () => {
            if (!isCurrent()) return;
            status.value = 'loading';
            record('loading');
        });
        instance.on('play', () => {
            if (!isCurrent()) return;
            status.value = 'playing';
            record('play');
        });
        instance.on('pause', () => {
            if (!isCurrent()) return;
            status.value = 'paused';
            record('pause');
        });
        instance.on('sentence', ({ sentence }) => {
            if (!isCurrent()) return;
            record('sentence', sentence?.tokens.map((token) => token.text).join(' ') ?? '');
        });
        instance.on('boundary', ({ token }) => {
            if (!isCurrent()) return;
            word.value = token.text;
            record('boundary', token.text);
        });
        instance.on('end', () => {
            if (!isCurrent()) return;
            reset();
            record('end');
        });
        instance.on('cancel', () => {
            if (!isCurrent()) return;
            reset();
            record('cancel');
        });
        instance.on('error', (err) => {
            if (!isCurrent()) return;
            reset();
            error.value = err?.message ?? String(err);
            record('error', error.value);
        });

        return instance;
    };

    /**
     * Start a new reading, or resume the paused one.
     * @param range Read only the content of the range.
     */
    const play = async (range?: Range | null) => {
        const root = target.value;
        if (!root || !supported.value) {
            return;
        }

        error.value = null;
        const current = speaker.value;
        if (current?.active && !range) {
            if (current.paused) {
                await current.play();
            }
            return;
        }

        if (activeSpeaker?.active) {
            await activeSpeaker.cancel().catch(() => {});
        }

        const instance = createSpeaker(root);
        speaker.value = instance;
        activeSpeaker = instance;
        try {
            // the promise resolves when the whole reading ends.
            await instance.play(range);
        } catch (err) {
            if (speaker.value === instance) {
                status.value = 'idle';
                error.value = err instanceof Error ? err.message : String(err);
            }
        }
    };

    const pause = async () => {
        if (speaker.value?.active && !speaker.value.paused) {
            await speaker.value.pause();
        }
    };

    const toggle = (range?: Range | null) => {
        if (status.value === 'playing' && !range) {
            return pause();
        }
        return play(range);
    };

    const stop = async () => {
        if (speaker.value?.active) {
            await speaker.value.cancel();
        }
    };

    const rewind = async () => {
        if (speaker.value?.active) {
            await speaker.value.rewind();
        }
    };

    const forward = async () => {
        if (speaker.value?.active) {
            await speaker.value.forward();
        }
    };

    const setRate = async (value: number) => {
        rate.value = value;
        const current = speaker.value;
        if (!current?.active) {
            return;
        }
        if (current.paused) {
            // a paused reading is not restarted: stop it, the next play uses the new rate.
            await stop();
            return;
        }
        // restart the reading with the new rate.
        await current.setRate(value);
    };

    onMounted(() => {
        supported.value = checkSupport();
    });

    onBeforeUnmount(() => {
        const current = speaker.value;
        speaker.value = null;
        if (current?.active) {
            current.cancel().catch(() => {});
        }
        if (activeSpeaker === current) {
            activeSpeaker = null;
        }
    });

    return {
        supported,
        status,
        rate,
        error,
        word,
        log,
        speaker,
        play,
        pause,
        toggle,
        stop,
        rewind,
        forward,
        setRate,
    };
}
