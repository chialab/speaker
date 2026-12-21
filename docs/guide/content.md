# Preparing the content

Speaker reads the DOM as it is, so well structured and accessible markup is usually all it needs. This page shows how the markup changes the reading: every demo is **editable**, and the list below it shows the tokens that Speaker extracts from the content. Hover a token to find it in the text.

## Blocks

Speaker walks the element in document order. Some elements start a new **block**: a block is read as a whole, highlighted as a whole, and a sentence never spans two blocks.

<TokenViewer label="Blocks demo">
    <h3>A heading is a block</h3>
    <p>A paragraph is a block, <strong>while bold</strong> and <a href="#blocks">links</a> are inline.</p>
    <ul>
        <li>Each list item</li>
        <li>is a block</li>
    </ul>
    <span style="display: block">An element displayed as block is a block too</span>
</TokenViewer>

These elements are always blocks: `p`, `div`, `section`, `article`, `header`, `footer`, `aside`, `nav`, `main`, `li`, `td`, `th`, `blockquote`, `pre` and the headings. Any other element is a block when its computed `display` is `block`, `flex`, `grid` or one of the table values.

## Languages

Each word is read in the language of the closest element with a `lang` attribute. Elements without a language use the `lang` option of the speaker, which defaults to the language of the document (or of the browser).

<SpeakerDemo label="Languages demo">
    <p>This sentence is read in English. <span lang="it-IT">Questa frase invece è letta in italiano,</span> <span lang="fr-FR">et celle-ci en français.</span></p>
</SpeakerDemo>

```html
<p>
    This sentence is read in English.
    <span lang="it-IT">Questa frase invece è letta in italiano,</span>
    <span lang="fr-FR">et celle-ci en français.</span>
</p>
```

When the device has no voice for a language, its words are skipped and a warning is logged in the console. See [Voices](./voices) to check the voices of your device.

For content without `lang` attributes, Speaker can detect the language of each block and sentence: see [Language detection](./language).

```js
const speaker = new Speaker(article, {
    lang: 'it-IT', // the language of the elements without `lang`
});
```

## Voices

Two CSS custom properties choose the voice of an element and of its children:

- `--voice-type`: `male` or `female`. Speaker picks the best voice of that type among the [recommended voices](./voices#recommended-voices) available on the device.
- `--voice`: a comma separated list of voice names. The first one available on the device is used, otherwise Speaker falls back to `--voice-type` and to the default voice.

<SpeakerDemo label="Voice types demo">
    <p>The narrator speaks with the default voice.</p>
    <blockquote style="--voice-type: male">
        <p>This quote asks for a male voice <span aria-hidden="true">(if available)</span>.</p>
    </blockquote>
    <blockquote style="--voice-type: female">
        <p>This quote asks for a female voice <span aria-hidden="true">(if available)</span>.</p>
    </blockquote>
</SpeakerDemo>

```css
.character-anna {
    --voice-type: female;
    --voice: Samantha, Microsoft Aria Online (Natural) - English (United States);
}
```

Since they are custom properties, voices can be assigned with any selector and are inherited by the children. Do not quote the names of the voices.

## Alternative texts

Elements without text are read through their alternative text. Speaker checks, in order, the attributes `aria-label`, `aria-labelledby`, `alt` and `data-mathml`, and uses the first one it finds.

<TokenViewer label="Alternative texts demo">
    <p>
        A logo
        <img width="24" height="24" alt="an orange circle" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='10' fill='%23f07c00'/%3E%3C/svg%3E">
        and an icon button
        <button type="button" aria-label="Share this page"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3zm5 16H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2z"/></svg></button>.
    </p>
    <p>
        <span id="chart-label" hidden>A chart of the readings per month</span>
        <svg role="img" aria-labelledby="chart-label" width="48" height="24" viewBox="0 0 48 24"><path fill="currentColor" d="M2 22h8V12H2zm12 0h8V4h-8zm12 0h8V8h-8zm12 0h8V16h-8z"/></svg>
    </p>
</TokenViewer>

`aria-labelledby` must contain a single `id`. Change the list of attributes with the `altAttributes` option:

```js
const speaker = new Speaker(article, {
    altAttributes: ['aria-label', 'alt', 'title'],
});
```

## Form fields

Text fields, text areas and select boxes are read with their current value: edit the fields and see the tokens change.

<TokenViewer :editable="false" label="Form fields demo">
    <p>
        My name is <input type="text" value="Anna" aria-label="Name">
        and I live in
        <select aria-label="City">
            <option>Bologna</option>
            <option>Rome</option>
            <option>Turin</option>
        </select>.
    </p>
</TokenViewer>

## Ignored content

Hidden elements (`display: none`, `hidden`) are never read. Elements with `aria-hidden` are skipped too, so decorative content stays silent for Speaker as it does for screen readers. Use the `ignore` option to skip other elements: a selector, a list of selectors or a function that receives a node.

<TokenViewer :options="{ ignore: ['[aria-hidden]', '.footnote-ref'] }" label="Ignored content demo">
    <p>
        Speaker reads this text<sup class="footnote-ref"><a href="#ignored-content">1</a></sup> <span aria-hidden="true">★★★</span> but not the footnote reference, the decorative stars
        <span hidden>or the hidden text</span>.
    </p>
</TokenViewer>

```js
const speaker = new Speaker(article, {
    ignore: ['[aria-hidden]', '.footnote-ref'],
});
```

::: tip
The default value of `ignore` is `'[aria-hidden]'`: keep it in the list when you add your own rules.
:::

## Formulas

The content of `<math>` elements and of elements with the `data-mathml` attribute is not spoken: their tokens are struck through in the list below. Provide a textual alternative next to the formula if it must be read.

<TokenViewer label="Formulas demo">
    <p>
        The area of a circle is
        <math><mi>π</mi><msup><mi>r</mi><mn>2</mn></msup></math>.
    </p>
</TokenViewer>

## Symbols and punctuation

Punctuation that the voices would spell out (brackets, quotes, pictographic symbols…) is replaced by a comma, which voices read as a short pause. The `<` and `>` signs are read as words in English, Italian, Spanish, French, German and Portuguese. See [Sentences and words](./tokenizer) to change both behaviors.
