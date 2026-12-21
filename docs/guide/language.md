# Language detection

Speaker reads each part of a text with a voice for its language, taken from the `lang` attributes of the content (see [Languages](./content#languages)). Content often comes without them: a text pasted from elsewhere, a page in one language that quotes another one, a site that does not know the language of what its users write. With the `detectLanguage` option, Speaker detects the language of the text that has none.

```js
import { Speaker } from '@chialab/speaker';

const speaker = new Speaker(article, {
    lang: 'en', // the fallback when no language is detected
    detectLanguage: true,
});
```

<SpeakerDemo label="Language detection demo" :options="{ detectLanguage: true }">
    <p>Il ciclo dell’acqua descrive come l’acqua si muove continuamente tra la terra, il mare e il cielo.</p>
    <blockquote>
        <p>Water is the driving force of all nature, as Leonardo da Vinci wrote in his notebooks.</p>
    </blockquote>
    <p>Le soleil chauffe les océans et l’eau s’évapore lentement vers le ciel.</p>
</SpeakerDemo>

The paragraphs of the demo have no `lang` attribute: where the browser can detect languages, each one is read with a voice of its own language. Elsewhere, the whole text is read in the language of the page.

## How it works

When a reading starts, Speaker detects:

1. the language of each **block** as a whole, which is the most reliable detection;
2. then the language of each **sentence** long enough to be told apart, so that a quotation or a sentence in another language inside a block is read with its own voice.

A detected language is used only when the detection is confident enough **and** the device has a voice for it; otherwise the text is read in the `lang` of the speaker. A wrong language is worse than none, so short texts (a word, a short phrase) are never detected.

A `lang` attribute set on an element **inside** the root of the speaker always wins over the detection. The `lang` of the document does not count as set: a page in one language can embed texts in other ones, so its language is only the fallback.

The [symbols read as words](./tokenizer#punctuation-and-symbols) (`symbolsToWords`) follow the detected language too: `<` is read _less than_ in an English sentence and _minore_ in an Italian one.

The detection runs once, at the start of each reading. If the reading is stopped or started again while it runs, its result is dropped, and the reading can be stopped while the detection runs.

## Browser support

The default backend is the [Language Detector API](https://developer.mozilla.org/docs/Web/API/LanguageDetector) of the browser, available in Chrome 138+ and Edge on desktop. It runs on the device, with a model the browser downloads once. Where the API is missing, Speaker reads the text as if `detectLanguage` were off.

```js
import { checkLanguageDetectorSupport, getLanguageDetectorAvailability } from '@chialab/speaker';

if (checkLanguageDetectorSupport()) {
    // 'available', 'downloadable', 'downloading' or 'unavailable'
    const availability = await getLanguageDetectorAvailability(['it', 'en']);
}
```

::: warning
A `downloadable` model is downloaded at its first use, which requires a user activation: start the first reading from a click, as a play button does.
:::

To show a read aloud control only where it can work, check the voices too: `hasVoice(lang)` tells whether the device has a voice for a language.

```js
import { checkSupport, hasVoice } from '@chialab/speaker';

const canRead = checkSupport() && (await hasVoice(document.documentElement.lang));
```

## Options

Pass an object instead of `true` to tune the detection:

```js
const speaker = new Speaker(article, {
    detectLanguage: {
        expectedLanguages: ['it', 'en'], // a hint for the detector
        minConfidence: 0.8, // the minimum confidence of a detection, from 0 to 1
        minLength: 20, // the minimum number of letters of a text to detect
    },
});
```

| Option              | Type                      | Default                                             | Description                                                     |
| ------------------- | ------------------------- | --------------------------------------------------- | --------------------------------------------------------------- |
| `expectedLanguages` | `string[]`                | The `lang` of the speaker and the browser languages | The languages the text is most likely written in, as a hint.    |
| `minConfidence`     | `number`                  | `0.8`                                               | The minimum confidence of a detection to be used.               |
| `minLength`         | `number`                  | `20`                                                | The minimum number of letters of a text to be detected.         |
| `backend`           | `LanguageDetectorBackend` | `builtInLanguageDetector`                           | The detector. See [Other detectors](#other-detectors).          |

## Other detectors

A backend is a function that ranks the languages of a text, the most likely first. Use one to detect languages where the browser API is missing, for instance with a library such as [ELD](https://github.com/nitotm/efficient-language-detector-js):

```js
import { eld } from 'eld/small';

const speaker = new Speaker(article, {
    detectLanguage: {
        backend: async (text, expectedLanguages) => {
            const result = eld.detect(text);
            return result.language ? [{ lang: result.language, confidence: result.isReliable() ? 1 : 0 }] : [];
        },
    },
});
```

Keep in mind that a detection library adds weight to the page: the built-in API costs nothing to download.

## Detect any text

`detectLanguage` is also exported as a function, with the same options, to detect the language of any text, for instance to set the `lang` attributes of the content before reading it:

```js
import { detectLanguage } from '@chialab/speaker';

const lang = await detectLanguage('Il gatto dorme sul divano tutto il pomeriggio.');
// 'it', or null when the language cannot be told reliably
```
