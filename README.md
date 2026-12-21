# Speaker

**A text2speech implementation for HTML documents.**

[![NPM](https://img.shields.io/npm/v/@chialab/speaker.svg)](https://www.npmjs.com/package/@chialab/speaker)

---

## Get the library

Install via NPM or Yarn:

```
npm i @chialab/speaker
```

```
yarn add @chialab/speaker
```

```
pnpm add @chialab/speaker
```

## Usage

### Initialize

```js
import { Speaker } from '@chialab/speaker';

const article = document.querySelector('article');
const speaker = new Speaker(article);
```

### Playback

```js
speaker.play(); // Play or resume playback
speaker.pause(); // Pause
speaker.stop(); // Stop
```

### Highlight

Highlight the active sentence and/or word:

```js
speaker.setupHighlighter({
    boundaries: true,
    sentences: true,
});
```

> [!WARNING]  
> The client must support [CSS Highlights API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API) to enable highlighting. ([caniuse.com](https://caniuse.com/mdn-api_highlight))

> [!NOTE]  
> Some voices do not dispatch boundary events: with those, words cannot be tracked and only the current sentence (and block) gets highlighted.

If you need to handle highlighting on your own, listen the `sentence` and `boundary` events:

```js
speaker.on('sentence', ({ sentence, block }) => {
    // the speaker moved to a new sentence.
});

speaker.on('boundary', ({ token, sentence, block }) => {
    // the speaker moved to a new word, only for voices supporting boundary events.
});
```

#### Highlights colors

You can stylize highlighted words, sentences and blocks via CSS:

```css
::highlight(speaker-blocks-highlight) {
    background-color: #ffc80080;
}

::highlight(speaker-sentences-highlight) {
    background-color: #ffc800;
}

::highlight(speaker-boundaries-highlight) {
    background-color: #ff9300;
}
```

---

### Language detection

The speaker reads each text with a voice for its language: the `lang` of the closest element, or the `lang` option. Pass `detectLanguage` to detect the language of the text that has no `lang` set inside the root element, with the [Language Detector API](https://developer.mozilla.org/docs/Web/API/LanguageDetector) of the browser:

```js
const speaker = new Speaker(article, {
    lang: 'en',
    detectLanguage: true,
});
```

Each block is detected as a whole, then each of its sentences long enough to be told apart, so that a quotation in another language is read with its own voice. A language is used only when it is detected confidently and a voice can speak it; otherwise the `lang` option is used. The `lang` of the document does not count as set, since a page can embed text in other languages.

Options tune the detection, or use another backend where the API is missing (other browsers, Node):

```js
import { detectLanguage } from '@chialab/speaker';

const speaker = new Speaker(article, {
    detectLanguage: {
        expectedLanguages: ['it', 'en'], // a hint for the detector
        minConfidence: 0.8, // the minimum confidence of a detection
        minLength: 20, // the minimum number of letters of a text to detect
        backend: async (text, expectedLanguages) => [{ lang: 'it', confidence: 0.9 }],
    },
});

// the same detection, for any text
const lang = await detectLanguage('Il gatto dorme sul divano tutto il pomeriggio.');
```

`checkLanguageDetectorSupport()` tells whether the API exists, `getLanguageDetectorAvailability()` whether its model is available or must be downloaded (its first use then requires a user activation), and `hasVoice(lang)` whether a voice can speak a language.

## Development

[![Build status](https://github.com/chialab/speaker/workflows/Main/badge.svg)](https://github.com/chialab/speaker/actions?query=workflow%3ABuild)
[![codecov](https://codecov.io/gh/chialab/speaker/branch/main/graph/badge.svg)](https://codecov.io/gh/chialab/speaker)

### Build

Install the dependencies

```
pnpm install
```

and run the `build` script:

```
pnpm build
```

This will generate the ESM and CJS bundles in the `dist` folder and declaration files in the `types` folder.

### Documentation

The documentation is a [VitePress](https://vitepress.dev) site in the `docs` folder, deployed to GitHub Pages on every push to `main`. Its live demos run the sources of the library. Start it locally with:

```
pnpm docs:dev
```

and build it in the `public` folder with:

```
pnpm docs:build
```

---

## License

**Speaker** is released under the [MIT](https://github.com/chialab/speaker/blob/main/LICENSE) license.
