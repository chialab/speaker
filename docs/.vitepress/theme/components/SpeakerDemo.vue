<script setup lang="ts">
    import { getVoices, type HighlighterOptions, type SpeakerOptions, voices as knownVoices } from '@chialab/speaker';
    import { computed, onMounted, ref, watch } from 'vue';
    import { useSpeaker } from '../composables/useSpeaker';

    type Control = 'play' | 'stop' | 'rewind' | 'forward' | 'rate';

    const props = withDefaults(
        defineProps<{
            /**
             * Options passed to the Speaker constructor.
             */
            options?: Partial<SpeakerOptions>;
            /**
             * Highlighter options, `false` to disable highlighting.
             */
            highlighter?: HighlighterOptions | false;
            /**
             * The controls to show in the toolbar.
             */
            controls?: Control[];
            /**
             * Show the log of the events.
             */
            log?: boolean;
            /**
             * Accessible label of the demo.
             */
            label?: string;
        }>(),
        {
            options: undefined,
            highlighter: () => ({ sentences: true, boundaries: true }),
            controls: () => ['play', 'stop', 'rewind', 'forward', 'rate'],
            log: false,
            label: 'Speaker demo',
        }
    );

    const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

    const content = ref<HTMLElement | null>(null);
    const { supported, status, rate, error, word, log, toggle, stop, rewind, forward, setRate } = useSpeaker(content, {
        speaker: () => props.options,
        highlighter: () => props.highlighter,
        log: props.log,
    });

    const missingVoiceTypes = ref<string[]>([]);

    /**
     * Warn when an element asks for a type of voice that is not installed for its language.
     */
    const checkVoiceTypes = async () => {
        const root = content.value;
        if (!root || !supported.value) {
            return;
        }
        const requests = new Set<string>();
        for (const element of root.querySelectorAll<HTMLElement>('[style*="--voice-type"]')) {
            const type = element.style.getPropertyValue('--voice-type').trim();
            const lang = element.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || 'en';
            requests.add(`${type}|${lang.split(/[-_]/)[0].toLowerCase()}`);
        }
        if (!requests.size) {
            return;
        }
        let installed: SpeechSynthesisVoice[];
        try {
            installed = await getVoices();
        } catch {
            return;
        }
        const missing: string[] = [];
        for (const request of requests) {
            const [type, lang] = request.split('|') as [string, keyof typeof knownVoices];
            const found = installed.some(
                (voice) =>
                    voice.lang.split(/[-_]/)[0].toLowerCase() === lang &&
                    knownVoices[lang]?.some(([name, , gender]) => name === voice.name && gender === type)
            );
            if (!found) {
                missing.push(`${type} (${lang})`);
            }
        }
        missingVoiceTypes.value = missing;
    };

    onMounted(checkVoiceTypes);

    const active = computed(() => status.value !== 'idle');
    const has = (control: Control) => props.controls.includes(control);

    const statusLabel = computed(() => {
        switch (status.value) {
            case 'loading':
                return 'Loading…';
            case 'playing':
                return word.value ? `Reading “${word.value}”` : 'Reading';
            case 'paused':
                return 'Paused';
            default:
                return 'Select some text to read only a part of it.';
        }
    });

    /**
     * The selection is captured on pointerdown, before the button can collapse it.
     */
    let selectionRange: Range | null = null;
    const captureSelection = () => {
        selectionRange = null;
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed || !selection.rangeCount || !content.value) {
            return;
        }
        const range = selection.getRangeAt(0);
        if (content.value.contains(range.commonAncestorContainer)) {
            selectionRange = range.cloneRange();
        }
    };

    const onPlay = () => {
        if (!selectionRange) {
            captureSelection();
        }
        const range = selectionRange;
        selectionRange = null;
        if (range) {
            window.getSelection()?.removeAllRanges();
        }
        toggle(range);
    };

    const onRate = (event: Event) => setRate(Number((event.target as HTMLSelectElement).value));

    // new options are applied to the next reading.
    watch(
        () => [props.options, props.highlighter],
        () => {
            stop();
        },
        { deep: true }
    );
</script>

<template>
    <section class="speaker-demo" :aria-label="label">
        <div class="speaker-demo-toolbar" role="toolbar" :aria-label="`${label} controls`">
            <button
                v-if="has('play')"
                type="button"
                class="speaker-demo-button speaker-demo-button--primary"
                :disabled="!supported"
                :aria-label="status === 'playing' ? 'Pause' : status === 'paused' ? 'Resume' : 'Read'"
                @pointerdown="captureSelection"
                @click="onPlay">
                <svg v-if="status === 'playing'" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
                <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                </svg>
            </button>
            <button
                v-if="has('stop')"
                type="button"
                class="speaker-demo-button"
                :disabled="!active"
                aria-label="Stop"
                @click="stop()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z" /></svg>
            </button>
            <button
                v-if="has('rewind')"
                type="button"
                class="speaker-demo-button"
                :disabled="!active"
                aria-label="Previous sentence"
                @click="rewind()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" /></svg>
            </button>
            <button
                v-if="has('forward')"
                type="button"
                class="speaker-demo-button"
                :disabled="!active"
                aria-label="Next sentence"
                @click="forward()">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" /></svg>
            </button>
            <label v-if="has('rate')" class="speaker-demo-rate">
                <span class="visually-hidden">Rate</span>
                <select :value="rate" :disabled="!supported" @change="onRate">
                    <option v-for="value in RATES" :key="value" :value="value">{{ value }}×</option>
                </select>
            </label>
            <p class="speaker-demo-status" role="status">{{ statusLabel }}</p>
        </div>

        <p v-if="!supported" class="speaker-demo-message">
            This browser does not support the Web Speech API: the demo cannot speak.
        </p>
        <p v-else-if="error" class="speaker-demo-message" role="alert">{{ error }}</p>
        <p v-if="missingVoiceTypes.length" class="speaker-demo-message" role="status">
            No installed voice found for: {{ missingVoiceTypes.join(', ') }}. The demo falls back to another voice; see
            the <a href="./voices">list of voices</a> of your browser.
        </p>

        <div ref="content" class="speaker-demo-content">
            <slot />
        </div>

        <div v-if="props.log" class="speaker-demo-log">
            <div class="speaker-demo-log-header">
                <span>Events</span>
                <button type="button" :disabled="!log.length" @click="log = []">Clear</button>
            </div>
            <ol aria-label="Events log" aria-live="off">
                <li v-if="!log.length" class="speaker-demo-log-empty">Press play to see the events.</li>
                <li v-for="entry in log" :key="entry.id">
                    <code :data-type="entry.type">{{ entry.type }}</code>
                    <span>{{ entry.detail }}</span>
                </li>
            </ol>
        </div>
    </section>
</template>

<style scoped>
    .speaker-demo {
        margin: 1.5rem 0;
        overflow: hidden;
        border: 1px solid var(--vp-c-border);
        border-radius: 0.75rem;
    }

    .speaker-demo-toolbar {
        position: relative;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem;
        padding: 0.5rem 0.75rem;
        background: var(--vp-c-bg-alt);
        border-bottom: 1px solid var(--vp-c-border);
    }

    .speaker-demo-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.25rem;
        height: 2.25rem;
        color: var(--vp-c-text-1);
        border-radius: 50%;
        transition: background-color 0.2s ease-out;
    }

    .speaker-demo-button svg {
        width: 1.5rem;
        height: 1.5rem;
        fill: currentColor;
    }

    .speaker-demo-button:hover:not(:disabled) {
        background: var(--vp-c-default-soft);
    }

    .speaker-demo-button:active:not(:disabled) {
        background: var(--vp-c-default-2);
    }

    .speaker-demo-button:disabled {
        opacity: 0.35;
        cursor: not-allowed;
    }

    .speaker-demo-button--primary {
        color: var(--vp-button-brand-text);
        background: var(--vp-button-brand-bg);
    }

    .speaker-demo-button--primary:hover:not(:disabled) {
        background: var(--vp-button-brand-hover-bg);
    }

    .speaker-demo-button--primary:active:not(:disabled) {
        background: var(--vp-button-brand-active-bg);
    }

    .speaker-demo-rate select {
        height: 2.25rem;
        margin-left: 0.25rem;
        padding: 0 0.5rem;
        font-size: 0.875rem;
        background: var(--vp-c-bg);
        border: 1px solid var(--vp-c-border);
        border-radius: 0.5rem;
        cursor: pointer;
    }

    .speaker-demo-status {
        flex: 1 1 12rem;
        margin: 0 0 0 0.5rem !important;
        overflow: hidden;
        color: var(--vp-c-text-2);
        font-size: 0.875rem;
        line-height: 1.4 !important;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    .speaker-demo-message {
        margin: 0 !important;
        padding: 0.5rem 1rem;
        color: var(--vp-c-warning-1);
        font-size: 0.875rem;
        background: var(--vp-c-warning-soft);
    }

    .speaker-demo-content {
        padding: 0.5rem 1.5rem;
    }

    .speaker-demo-content :deep(::selection) {
        background: color-mix(in srgb, var(--speaker-highlight-color) 35%, transparent);
    }

    .speaker-demo-log {
        border-top: 1px solid var(--vp-c-border);
    }

    .speaker-demo-log-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.5rem 1rem;
        font-size: 0.75rem;
        font-weight: 500;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        background: var(--vp-c-bg-alt);
    }

    .speaker-demo-log-header button {
        font-size: 0.75rem;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        text-decoration: underline;
    }

    .speaker-demo-log-header button:disabled {
        opacity: 0.35;
    }

    .speaker-demo-log ol {
        height: 12rem;
        margin: 0 !important;
        padding: 0.5rem 1rem !important;
        overflow: auto;
        font-family: var(--vp-font-family-mono);
        font-size: 0.8125rem;
        list-style: none;
    }

    .speaker-demo-log li {
        display: flex;
        gap: 0.75rem;
        margin: 0 !important;
        line-height: 1.8;
    }

    .speaker-demo-log li span {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    .speaker-demo-log code {
        flex: none;
        width: 6rem;
        padding: 0 !important;
        background: transparent !important;
    }

    .speaker-demo-log code[data-type='sentence'] {
        color: var(--vp-c-brand-1);
    }

    .speaker-demo-log code[data-type='error'] {
        color: var(--vp-c-danger-1);
    }

    .speaker-demo-log-empty {
        color: var(--vp-c-text-3);
        font-family: var(--vp-font-family-base);
    }

    .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }

    @media (forced-colors: active) {
        .speaker-demo-button--primary {
            border: 1px solid ButtonText;
        }
    }
</style>
