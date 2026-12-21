<script setup>
import { computed, reactive } from 'vue';

const highlights = reactive({
    blocks: true,
    sentences: true,
    boundaries: true,
});

const snippet = computed(() => `speaker.setupHighlighter(${JSON.stringify(highlights, null, 4).replace(/"(\w+)":/g, '$1:')});`);
</script>

# Highlight

Speaker can highlight what it is reading: the current **block** (a paragraph, a heading, a list item…), the current **sentence** and the current **word**. Highlights use the [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API): the markup of the page does not change, so the highlights never break the layout, the selection or the event listeners of the content.

Choose the highlights and press play:

<div class="highlight-options">
    <label><input type="checkbox" v-model="highlights.blocks"> Blocks</label>
    <label><input type="checkbox" v-model="highlights.sentences"> Sentences</label>
    <label><input type="checkbox" v-model="highlights.boundaries"> Words</label>
</div>

<SpeakerDemo :highlighter="{ ...highlights }" label="Highlight demo">
    <p>
        The block highlight covers the whole paragraph that is being read. The sentence highlight covers
        the sentence. The word highlight follows the voice, one word at a time.
    </p>
    <ul>
        <li>Every list item is a block of its own.</li>
        <li>So it gets its own block highlight.</li>
    </ul>
</SpeakerDemo>

The demo runs this code:

```js-vue
{{ snippet }}
```

## Setup

Call `setupHighlighter()` once, after creating the speaker:

```js
speaker.setupHighlighter({
    blocks: false,
    sentences: true,
    boundaries: true,
});
```

| Option       | Default | Highlight name                 | Description                  |
| ------------ | ------- | ------------------------------ | ---------------------------- |
| `blocks`     | `false` | `speaker-blocks-highlight`     | The block being read.        |
| `sentences`  | `false` | `speaker-sentences-highlight`  | The sentence being read.     |
| `boundaries` | `false` | `speaker-boundaries-highlight` | The word being read.         |

The highlights are cleared when the reading ends, is canceled or fails.

## Colors

Highlights have no style by default: give them a color with the `::highlight()` pseudo-element.

```css
::highlight(speaker-blocks-highlight) {
    background-color: #ffc80026;
}

::highlight(speaker-sentences-highlight) {
    background-color: #ffc80099;
}

::highlight(speaker-boundaries-highlight) {
    background-color: #ff9300;
}
```

Only a few properties can be used in a highlight: `color`, `background-color`, `text-decoration` and `text-shadow` among them. Remember to style them for [forced colors](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) too:

```css
@media (forced-colors: active) {
    ::highlight(speaker-sentences-highlight) {
        color: HighlightText;
        background-color: Highlight;
    }
}
```

::: warning
Highlight names are global: if a page has more than one speaker, the highlights belong to the last one that called `setupHighlighter()`.
:::

## Voices without words

Some voices do not tell which word they are speaking (they do not dispatch `boundary` events): with those voices, only the block and the sentence are highlighted. See [Voices](./voices) to know which voices are affected.

## Custom highlights

If the CSS Custom Highlight API is not enough, or you want to show the reading somewhere else (a caption, a progress bar…), skip `setupHighlighter()` and listen to the [`sentence` and `boundary` events](./events). Every token has the DOM nodes and the offsets of its text, so it is easy to turn it into a `Range`:

```js
speaker.on('boundary', ({ token }) => {
    const range = new Range();
    range.setStart(token.startNode, token.startOffset);
    range.setEnd(token.endNode, token.endOffset);

    const rect = range.getBoundingClientRect();
    // ...
});
```

<style>
.highlight-options {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.5rem;
    margin: 1rem 0;
}

.highlight-options label {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
}
</style>
