# Frameworks

Speaker works on DOM elements and has no dependencies, so it fits any framework. The integration always follows the same steps:

1. create the speaker **in the browser**, once the element to read has been rendered;
2. mirror its events in the state of the component;
3. **cancel** the reading when the component is destroyed.

## Server-side rendering

The library can be imported on the server, but a `Speaker` needs a DOM element and the speech synthesis of the browser: create it only on the client, for instance in `onMounted` (Vue), `useEffect` (React) or `connectedCallback` (Web Components). Render the controls disabled on the server, and enable them on the client after `checkSupport()`.

## Vue

This documentation is built with [VitePress](https://vitepress.dev): its demos use the composable below, which wraps a speaker in reactive state. It creates a new speaker for each reading, so that changes to the options are applied at the next play, and stops the active speaker of the page before starting a new one.

<<< @/.vitepress/theme/composables/useSpeaker.ts

A component that uses it:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useSpeaker } from './useSpeaker';

const article = ref<HTMLElement | null>(null);
const { supported, status, toggle, stop } = useSpeaker(article);
</script>

<template>
    <div role="toolbar" aria-label="Read the article">
        <button type="button" :disabled="!supported" @click="toggle()">
            {{ status === 'playing' ? 'Pause' : 'Play' }}
        </button>
        <button type="button" :disabled="status === 'idle'" @click="stop()">Stop</button>
    </div>
    <article ref="article">
        <slot />
    </article>
</template>
```

The full player of the demos is [`SpeakerDemo.vue`](https://github.com/chialab/speaker/blob/main/docs/.vitepress/theme/components/SpeakerDemo.vue).

## React

```tsx
import { checkSupport, Speaker } from '@chialab/speaker';
import { type RefObject, useEffect, useRef, useState } from 'react';

type Status = 'idle' | 'loading' | 'playing' | 'paused';

export function useSpeaker(target: RefObject<HTMLElement | null>) {
    const speaker = useRef<Speaker | null>(null);
    const [status, setStatus] = useState<Status>('idle');
    const [supported, setSupported] = useState(false);

    useEffect(() => {
        const element = target.current;
        if (!element || !checkSupport()) {
            return;
        }

        const instance = new Speaker(element);
        instance.setupHighlighter({ sentences: true, boundaries: true });
        instance.on('loading', () => setStatus('loading'));
        instance.on('play', () => setStatus('playing'));
        instance.on('pause', () => setStatus('paused'));
        instance.on('end', () => setStatus('idle'));
        instance.on('cancel', () => setStatus('idle'));
        instance.on('error', () => setStatus('idle'));

        speaker.current = instance;
        setSupported(true);

        return () => {
            speaker.current = null;
            if (instance.active) {
                instance.cancel();
            }
        };
    }, [target]);

    return {
        supported,
        status,
        toggle: () => {
            const instance = speaker.current;
            if (!instance) return;
            if (instance.active && !instance.paused) {
                instance.pause();
            } else {
                instance.play();
            }
        },
        stop: () => {
            if (speaker.current?.active) {
                speaker.current.cancel();
            }
        },
    };
}
```

```tsx
export function Article({ children }) {
    const article = useRef<HTMLElement>(null);
    const { supported, status, toggle, stop } = useSpeaker(article);

    return (
        <>
            <div role="toolbar" aria-label="Read the article">
                <button type="button" disabled={!supported} onClick={toggle}>
                    {status === 'playing' ? 'Pause' : 'Play'}
                </button>
                <button type="button" disabled={status === 'idle'} onClick={stop}>
                    Stop
                </button>
            </div>
            <article ref={article}>{children}</article>
        </>
    );
}
```

## Web Components

A custom element that reads its own content, with a play button in its shadow root:

```js
import { checkSupport, Speaker } from '@chialab/speaker';

class ReadAloud extends HTMLElement {
    #speaker = null;

    constructor() {
        super();
        const shadowRoot = this.attachShadow({ mode: 'open' });
        shadowRoot.innerHTML = `
            <button type="button" part="button">Play</button>
            <slot></slot>
        `;
        this.button = shadowRoot.querySelector('button');
        this.button.addEventListener('click', () => this.toggle());
    }

    connectedCallback() {
        this.button.hidden = !checkSupport();
        this.#speaker = new Speaker(this);
        this.#speaker.setupHighlighter({ sentences: true, boundaries: true });
        this.#speaker.on('play', () => (this.button.textContent = 'Pause'));
        for (const type of ['pause', 'end', 'cancel', 'error']) {
            this.#speaker.on(type, () => (this.button.textContent = 'Play'));
        }
    }

    disconnectedCallback() {
        if (this.#speaker?.active) {
            this.#speaker.cancel();
        }
        this.#speaker = null;
    }

    toggle() {
        if (this.#speaker.active && !this.#speaker.paused) {
            this.#speaker.pause();
        } else {
            this.#speaker.play();
        }
    }
}

customElements.define('read-aloud', ReadAloud);
```

```html
<read-aloud>
    <p>The content of the element is read aloud, the button in the shadow root is not.</p>
</read-aloud>
```

Speaker reads the light DOM of the element, so the content stays styleable and accessible, and the controls in the shadow root are never read.
