<script setup>
import { computed, ref } from 'vue';

const sentenceEnd = ref('[.!?:](\\s+|$)');
const useAbbreviations = ref(true);

const options = computed(() => {
    const result = {};
    try {
        result.sentenceEndRegexp = new RegExp(sentenceEnd.value);
    } catch {
        // keep the default while the expression is incomplete.
    }
    if (!useAbbreviations.value) {
        result.notableAbbreviations = { en: [] };
    }
    return result;
});
</script>

# Sentences and words

Before reading, Speaker splits the content in **tokens**: blocks, sentences and words. Sentences are the unit of the reading: each one is spoken by a separate utterance, highlighted as a whole, and `rewind()` and `forward()` move between them. This page shows the options that change how the text is split.

## Sentences

A sentence ends where the `sentenceEndRegexp` matches the end of a word: by default after `.`, `!`, `?` and `:`. Change the expression and see how the sentences change, or edit the text.

<div class="tokenizer-options">
    <label>
        <span><code>sentenceEndRegexp</code></span>
        <input v-model="sentenceEnd" type="text" spellcheck="false">
    </label>
    <label>
        <input v-model="useAbbreviations" type="checkbox">
        <span>Notable abbreviations</span>
    </label>
</div>

<TokenViewer :options="options" label="Sentences demo">
    <p>
        Mr. Smith arrived at 10 a.m. with Dr. Brown. Did they bring the map? Yes! They also brought
        a list of things to check: the lamp, the oil and the lens; the keeper wrote everything down.
    </p>
</TokenViewer>

```js
const speaker = new Speaker(article, {
    // also split sentences on semicolons
    sentenceEndRegexp: /[.!?:;](\s+|$)/,
});
```

## Abbreviations

When the expression includes the period, Speaker does not end a sentence after a known abbreviation, like _Mr._ or _a.m._ in the demo above. The library has a list of abbreviations for more than 40 languages, chosen by the language of the text. Replace the list of a language with the `notableAbbreviations` option:

```js
import { abbrs, Speaker } from '@chialab/speaker';

const speaker = new Speaker(article, {
    notableAbbreviations: {
        en: [...abbrs.en, 'approx.'],
        it: ['sig.', 'sig.ra', 'dott.'],
    },
});
```

Keys are lowercase language codes, short (`en`) or full (`en-gb`): the full code wins over the short one. An empty list disables the abbreviations of a language.

## Punctuation and symbols

Voices tend to spell out punctuation and pictographic symbols (like ★ or emoji), so Speaker replaces them with a comma, which voices read as a short pause. Only `.`, `,`, `:`, `;`, `-`, `!`, `?` and apostrophes are kept, while mathematical symbols are left to the voice. Change the characters to replace and their replacement with `textFilterRegexp` and `textFilterReplacement`:

```js
const speaker = new Speaker(article, {
    // replace only brackets
    textFilterRegexp: /[()[\]{}]/gu,
    // with nothing
    textFilterReplacement: '',
});
```

Some symbols are better read as words: `symbolsToWords` maps symbols to words per language. By default `<` and `>` are read as words in English, Italian, Spanish, French, German and Portuguese.

<TokenViewer :options="{ symbolsToWords: { en: { '<': 'less than', '>': 'greater than', '=': 'equals', '+': 'plus' } } }" label="Symbols demo">
    <p>3 + 4 = 7 and 7 > 5</p>
</TokenViewer>

```js
const speaker = new Speaker(article, {
    symbolsToWords: {
        en: { '<': 'less than', '>': 'greater than', '=': 'equals', '+': 'plus' },
    },
});
```

A symbol is replaced only when it is a word on its own. The option replaces the default map: include `<` and `>` if you still need them.

## The tokenizer

The tokenizer is exported by the library, so it can be used without a speaker: for instance to count the words of a document, or to build a reading progress bar. The demos of this page use it.

```js
import { tokenize, TokenType } from '@chialab/speaker';

for (const token of tokenize(article, TokenType.SENTENCE)) {
    console.log(token.tokens.map((word) => word.text).join(' '));
}
```

`tokenize()` is a generator: tokens are extracted lazily, while the iteration goes on. The second argument is a bitmask of the token types to collect: `TokenType.BOUNDARY` (words), `TokenType.SENTENCE`, `TokenType.BLOCK` or `TokenType.ALL`. It accepts the same options as the speaker (`ignore`, `altAttributes`, `sentenceEndRegexp`, `textFilterRegexp`, `textFilterReplacement`, `notableAbbreviations`, `symbolsToWords`, `root`), plus:

| Option        | Description                                                                 |
| ------------- | --------------------------------------------------------------------------- |
| `range`       | Collect only the tokens inside a `Range`.                                   |
| `blocks`      | The elements that start a block: a selector, a list or a function.          |
| `inputs`      | The form fields read by value: a selector, a list or a function.            |
| `defaultLang` | The language of the text without a `lang` attribute (default `en`).         |

`TokenWalker` wraps the generator to move back and forth between tokens, as the speaker does for `rewind()` and `forward()`:

```js
import { TokenType, TokenWalker } from '@chialab/speaker';

const walker = new TokenWalker(article, TokenType.ALL, {});
const first = walker.nextToken();
walker.nextGroup(TokenType.SENTENCE);
```

<style>
.tokenizer-options {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1.5rem;
    margin: 1rem 0;
}

.tokenizer-options label {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
}

.tokenizer-options input[type='text'] {
    width: 14rem;
    height: 2rem;
    padding: 0 0.5rem;
    font-family: var(--vp-font-family-mono);
    font-size: 0.875rem;
    border: 1px solid var(--vp-c-border);
    border-radius: 0.5rem;
}
</style>
