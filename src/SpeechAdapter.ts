import type { Deferred } from './Deferred';
import type { BoundaryToken } from './Tokenizer';
import type { Utterance } from './Utterance';

/**
 * The interface a Text2Speech engine adapter must implement in order to be used by the `Speaker` class.
 * The native browser `Adapter` and the WASM based `EspeakAdapter` both implement this interface,
 * so they can be used interchangeably as the `adapter` option of the `Speaker` constructor.
 */
export interface SpeechAdapter {
    /**
     * Flag for active speech.
     */
    readonly active: boolean;

    /**
     * Get the pause state of the adapter.
     */
    readonly paused: boolean;

    /**
     * Cancel the current speaking.
     * @param resolvePromise Whether the current playback promise should be resolved instead of rejected.
     */
    cancel(resolvePromise?: boolean): Promise<void>;

    /**
     * Pause the current speaking.
     */
    pause(): Promise<void>;

    /**
     * Start or resume a speaking.
     * @param utterances A list of utterances to speak.
     */
    play(utterances?: Utterance[]): Promise<Deferred>;

    /**
     * Check if a token can be spoken by the adapter.
     * @param token The token to check.
     */
    canSpeech(token: BoundaryToken): boolean;
}
