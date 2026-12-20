<script setup lang="ts">
    import {
        type BlockToken,
        type BoundaryToken,
        type SentenceToken,
        type Token,
        type TokenizerOptions,
        TokenType,
        tokenize,
    } from '@chialab/speaker';
    import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';

    interface SentenceGroup {
        sentence: SentenceToken | null;
        words: BoundaryToken[];
    }

    interface BlockGroup {
        block: BlockToken;
        sentences: SentenceGroup[];
    }

    const props = withDefaults(
        defineProps<{
            /**
             * Options for the tokenizer.
             */
            options?: TokenizerOptions;
            /**
             * Let the user edit the content.
             */
            editable?: boolean;
            /**
             * Accessible label of the demo.
             */
            label?: string;
        }>(),
        {
            options: undefined,
            editable: true,
            label: 'Tokenizer demo',
        }
    );

    const HIGHLIGHT_NAME = 'speaker-docs-token';

    const content = ref<HTMLElement | null>(null);
    const blocks = shallowRef<BlockGroup[]>([]);
    const failure = ref<string | null>(null);

    const stats = computed(() => {
        let sentences = 0;
        let words = 0;
        for (const block of blocks.value) {
            sentences += block.sentences.filter((group) => group.sentence).length;
            for (const group of block.sentences) {
                words += group.words.length;
            }
        }
        return { blocks: blocks.value.length, sentences, words };
    });

    /**
     * Tokenize the content with the same defaults of the Speaker.
     */
    const analyze = () => {
        const root = content.value;
        if (!root) {
            return;
        }

        try {
            const tokens = [
                ...tokenize(root, TokenType.ALL, {
                    defaultLang: document.documentElement.lang || 'en',
                    altAttributes: ['aria-label', 'aria-labelledby', 'alt', 'data-mathml'],
                    ...props.options,
                }),
            ];
            failure.value = null;

            const sentenceByWord = new Map<BoundaryToken, SentenceToken>();
            for (const token of tokens) {
                if (token.type === TokenType.SENTENCE) {
                    for (const word of token.tokens) {
                        sentenceByWord.set(word, token);
                    }
                }
            }

            const result: BlockGroup[] = [];
            for (const token of tokens) {
                if (token.type !== TokenType.BLOCK) {
                    continue;
                }
                const sentences: SentenceGroup[] = [];
                let last: SentenceGroup | null = null;
                for (const word of token.tokens) {
                    const sentence = sentenceByWord.get(word) ?? null;
                    if (!last || last.sentence !== sentence) {
                        last = { sentence, words: [] };
                        sentences.push(last);
                    }
                    last.words.push(word);
                }
                result.push({ block: token, sentences });
            }

            blocks.value = markRaw(result);
        } catch (err) {
            failure.value = err instanceof Error ? err.message : String(err);
            blocks.value = [];
        }
    };

    let timeout: ReturnType<typeof setTimeout> | undefined;
    const scheduleAnalyze = () => {
        clearTimeout(timeout);
        timeout = setTimeout(analyze, 150);
    };

    /**
     * Words inside MathML are not spoken by the Speaker.
     */
    const isMuted = (word: BoundaryToken) => !!word.startNode.parentElement?.closest('math, [data-mathml]');

    const describe = (word: BoundaryToken) =>
        [
            `“${word.text}”`,
            `lang: ${word.lang}`,
            word.voiceType ? `voice type: ${word.voiceType.trim()}` : null,
            word.voice ? `voice: ${word.voice.trim()}` : null,
            isMuted(word) ? 'skipped by the speaker' : null,
        ]
            .filter(Boolean)
            .join(' · ');

    const showLang = (words: BoundaryToken[], index: number) => index === 0 || words[index - 1].lang !== words[index].lang;

    const highlight = (...tokens: Token[]) => {
        if (typeof Highlight !== 'function' || !CSS.highlights) {
            return;
        }
        const range = new Range();
        range.setStart(tokens[0].startNode, tokens[0].startOffset);
        range.setEnd(tokens[tokens.length - 1].endNode, tokens[tokens.length - 1].endOffset);
        CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(range));
    };

    const unhighlight = () => {
        if (typeof Highlight === 'function' && CSS.highlights) {
            CSS.highlights.delete(HIGHLIGHT_NAME);
        }
    };

    watch(() => props.options, analyze, { deep: true });

    onMounted(() => {
        // wait for the styles of the page, the tokenizer reads the computed `display` of the elements.
        nextTick(analyze);
        window.addEventListener('load', analyze, { once: true });
    });

    onBeforeUnmount(() => {
        clearTimeout(timeout);
        unhighlight();
    });
</script>

<template>
    <section class="token-viewer" :aria-label="label">
        <div
            ref="content"
            class="token-viewer-content"
            :contenteditable="editable ? 'true' : undefined"
            :title="editable ? 'Editable content' : undefined"
            :role="editable ? 'textbox' : undefined"
            :aria-multiline="editable ? 'true' : undefined"
            @input="scheduleAnalyze">
            <slot />
        </div>

        <div class="token-viewer-header">
            <span>Tokens</span>
            <span class="token-viewer-stats">
                {{ stats.blocks }} blocks · {{ stats.sentences }} sentences · {{ stats.words }} words
            </span>
        </div>

        <p v-if="failure" class="token-viewer-message" role="alert">{{ failure }}</p>

        <ol class="token-viewer-blocks">
            <li v-for="(group, blockIndex) in blocks" :key="blockIndex" class="token-viewer-block">
                <ol class="token-viewer-sentences">
                    <li
                        v-for="(sentence, sentenceIndex) in group.sentences"
                        :key="sentenceIndex"
                        class="token-viewer-sentence"
                        :class="{ 'token-viewer-sentence--open': !sentence.sentence }"
                        @mouseenter="highlight(...sentence.words)"
                        @mouseleave="unhighlight">
                        <button
                            v-for="(word, wordIndex) in sentence.words"
                            :key="wordIndex"
                            type="button"
                            class="token-viewer-word"
                            :class="{ 'token-viewer-word--muted': isMuted(word) }"
                            :title="describe(word)"
                            :aria-label="describe(word)"
                            @mouseenter.stop="highlight(word)"
                            @focus="highlight(word)"
                            @blur="unhighlight">
                            <small v-if="showLang(sentence.words, wordIndex)" class="token-viewer-lang">{{
                                word.lang
                            }}</small>
                            <small v-if="word.voiceType" class="token-viewer-voice">{{ word.voiceType.trim() }}</small>
                            {{ word.text }}
                        </button>
                    </li>
                </ol>
            </li>
        </ol>
    </section>
</template>

<style scoped>
    .token-viewer {
        margin: 1.5rem 0;
        overflow: hidden;
        border: 1px solid var(--vp-c-border);
        border-radius: 0.75rem;
    }

    .token-viewer-content {
        padding: 0.5rem 1.5rem;
        outline-offset: -2px !important;
    }

    .token-viewer-content[contenteditable] {
        cursor: text;
    }

    .token-viewer-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        font-size: 0.75rem;
        font-weight: 500;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        background: var(--vp-c-bg-alt);
        border-top: 1px solid var(--vp-c-border);
        border-bottom: 1px solid var(--vp-c-border);
    }

    .token-viewer-stats {
        color: var(--vp-c-text-2);
        font-weight: 400;
        letter-spacing: 0;
        text-transform: none;
    }

    .token-viewer-message {
        margin: 0 !important;
        padding: 0.5rem 1rem;
        color: var(--vp-c-danger-1);
        font-size: 0.875rem;
    }

    .token-viewer ol {
        margin: 0 !important;
        padding: 0 !important;
        list-style: none;
    }

    .token-viewer li {
        margin: 0 !important;
    }

    .token-viewer-blocks {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        max-height: 24rem;
        overflow: auto;
        padding: 0.75rem 1rem !important;
    }

    .token-viewer-block {
        padding: 0.5rem;
        border: 1px dashed var(--vp-c-border);
        border-radius: 0.5rem;
    }

    .token-viewer-sentences {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
    }

    .token-viewer-sentence {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        padding: 0.25rem;
        background: var(--vp-c-bg-soft);
        border-left: 3px solid var(--speaker-highlight-color);
        border-radius: 0.25rem;
    }

    .token-viewer-sentence--open {
        border-left-style: dotted;
    }

    .token-viewer-word {
        display: inline-flex;
        align-items: baseline;
        gap: 0.25rem;
        padding: 0 0.375rem;
        font-family: var(--vp-font-family-mono);
        font-size: 0.8125rem;
        line-height: 1.6;
        background: var(--vp-c-bg);
        border: 1px solid var(--vp-c-border);
        border-radius: 0.25rem;
        cursor: default;
    }

    .token-viewer-word:hover {
        border-color: var(--vp-c-text-3);
    }

    .token-viewer-word--muted {
        color: var(--vp-c-text-3);
        text-decoration: line-through;
    }

    .token-viewer-lang,
    .token-viewer-voice {
        padding: 0 0.25rem;
        color: var(--vp-c-text-2);
        font-size: 0.6875rem;
        background: var(--vp-c-default-soft);
        border-radius: 0.125rem;
    }

    .token-viewer-voice {
        color: var(--vp-c-brand-1);
    }

    @media (forced-colors: active) {
        .token-viewer-sentence {
            border-left-color: CanvasText;
        }
    }
</style>
