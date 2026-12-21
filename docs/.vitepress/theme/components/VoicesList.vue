<script setup lang="ts">
    import { checkSupport, getVoices, voices as knownVoices } from '@chialab/speaker';
    import { computed, onMounted, ref, shallowRef } from 'vue';
    import { useSpeaker } from '../composables/useSpeaker';

    interface VoiceRow {
        name: string;
        lang: string;
        local: boolean;
        boundaries: boolean;
        gender: string | null;
        quality: number | null;
    }

    const QUALITY = ['', 'low', 'normal', 'high', 'very high'];

    const loading = ref(true);
    const failure = ref<string | null>(null);
    const rows = shallowRef<VoiceRow[]>([]);
    const filter = ref('');
    const selected = shallowRef<VoiceRow | null>(null);

    const sample = ref<HTMLElement | null>(null);
    const { status, play, stop } = useSpeaker(sample, {
        highlighter: { boundaries: true },
    });

    const filtered = computed(() => {
        const query = filter.value.trim().toLowerCase();
        if (!query) {
            return rows.value;
        }
        return rows.value.filter(
            (row) => row.lang.toLowerCase().startsWith(query) || row.name.toLowerCase().includes(query)
        );
    });

    /**
     * Look for the voice in the list of recommended voices bundled with the library.
     */
    const findKnownVoice = (voice: SpeechSynthesisVoice) => {
        const lang = voice.lang.split(/[-_]/)[0].toLowerCase() as keyof typeof knownVoices;
        return knownVoices[lang]?.find(([name]) => name === voice.name) ?? null;
    };

    const preview = async (row: VoiceRow) => {
        if (selected.value === row && status.value !== 'idle') {
            await stop();
            return;
        }
        await stop();
        selected.value = row;
        // wait for the sample to get the lang and the voice of the selected row.
        requestAnimationFrame(() => play());
    };

    onMounted(async () => {
        if (!checkSupport()) {
            loading.value = false;
            failure.value = 'This browser does not support the Web Speech API.';
            return;
        }
        try {
            const list = await getVoices();
            rows.value = list
                .map((voice) => {
                    const known = findKnownVoice(voice);
                    return {
                        name: voice.name,
                        lang: voice.lang,
                        local: voice.localService,
                        // keep in sync with the voices excluded by the adapter.
                        boundaries: !/^google/i.test(voice.name),
                        gender: known?.[2] ?? null,
                        quality: known?.[3] ?? null,
                    };
                })
                .sort((a, b) => a.lang.localeCompare(b.lang) || (b.quality ?? 0) - (a.quality ?? 0));
            const lang = (document.documentElement.lang || navigator.language || '').split('-')[0];
            if (rows.value.some((row) => row.lang.startsWith(lang))) {
                filter.value = lang;
            }
        } catch (err) {
            failure.value = err instanceof Error ? err.message : String(err);
        } finally {
            loading.value = false;
        }
    });
</script>

<template>
    <section class="voices-list" aria-label="Available voices">
        <div class="voices-list-toolbar">
            <label>
                <span>Filter</span>
                <input v-model="filter" type="search" placeholder="Language or name, e.g. it, en-GB, Alice" />
            </label>
            <span class="voices-list-count" role="status">
                <template v-if="loading">Loading voices…</template>
                <template v-else-if="!failure">{{ filtered.length }} of {{ rows.length }} voices</template>
            </span>
        </div>

        <p v-if="failure" class="voices-list-message" role="alert">{{ failure }}</p>

        <div
            ref="sample"
            class="voices-list-sample"
            :lang="selected?.lang"
            :style="selected ? { '--voice': selected.name } : undefined">
            <p contenteditable="true" aria-label="Sample text">
                The voice speaks this sentence: edit it to try your own text.
            </p>
        </div>

        <div v-if="!failure" class="voices-list-table">
            <table>
                <thead>
                    <tr>
                        <th scope="col">Name</th>
                        <th scope="col">Language</th>
                        <th scope="col">Gender</th>
                        <th scope="col">Quality</th>
                        <th scope="col">Service</th>
                        <th scope="col">Words</th>
                        <th scope="col"><span class="visually-hidden">Preview</span></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in filtered" :key="`${row.name}-${row.lang}`">
                        <td>{{ row.name }}</td>
                        <td><code>{{ row.lang }}</code></td>
                        <td>{{ row.gender ?? '—' }}</td>
                        <td>{{ row.quality ? QUALITY[row.quality] : '—' }}</td>
                        <td>{{ row.local ? 'local' : 'remote' }}</td>
                        <td :title="row.boundaries ? 'Dispatches boundary events' : 'Only sentences are tracked'">
                            {{ row.boundaries ? 'tracked' : 'not tracked' }}
                        </td>
                        <td>
                            <button
                                type="button"
                                class="voices-list-play"
                                :aria-label="`${selected === row && status !== 'idle' ? 'Stop' : 'Play'} ${row.name}`"
                                @click="preview(row)">
                                {{ selected === row && status !== 'idle' ? 'Stop' : 'Play' }}
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>
</template>

<style scoped>
    .voices-list {
        margin: 1.5rem 0;
        overflow: hidden;
        border: 1px solid var(--vp-c-border);
        border-radius: 0.75rem;
    }

    .voices-list-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem 1rem;
        padding: 0.5rem 1rem;
        background: var(--vp-c-bg-alt);
        border-bottom: 1px solid var(--vp-c-border);
    }

    .voices-list-toolbar label {
        display: flex;
        flex: 1 1 16rem;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
    }

    .voices-list-toolbar input {
        flex: 1;
        height: 2rem;
        padding: 0 0.5rem;
        background: var(--vp-c-bg);
        border: 1px solid var(--vp-c-border);
        border-radius: 0.5rem;
    }

    .voices-list-count {
        color: var(--vp-c-text-2);
        font-size: 0.875rem;
    }

    .voices-list-message {
        margin: 0 !important;
        padding: 0.5rem 1rem;
        color: var(--vp-c-warning-1);
        font-size: 0.875rem;
        background: var(--vp-c-warning-soft);
    }

    .voices-list-sample {
        padding: 0 1.5rem;
        border-bottom: 1px solid var(--vp-c-border);
    }

    .voices-list-table {
        max-height: 24rem;
        overflow: auto;
    }

    .voices-list-table table {
        display: table;
        width: 100%;
        margin: 0 !important;
        font-size: 0.8125rem;
    }

    .voices-list-table th {
        position: sticky;
        top: 0;
        background: var(--vp-c-bg);
    }

    .voices-list-play {
        padding: 0 0.75rem;
        font-size: 0.8125rem;
        line-height: 1.75rem;
        border: 1px solid var(--vp-c-border);
        border-radius: 0.5rem;
    }

    .voices-list-play:hover {
        background: var(--vp-c-bg-soft);
    }

    .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }
</style>
