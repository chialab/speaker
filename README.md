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

Detect the language of the text that has no `lang` attribute, so that each block and sentence is read with a voice of its language (with the [Language Detector API](https://developer.mozilla.org/docs/Web/API/LanguageDetector) of the browser, or a backend of your own):

```js
const speaker = new Speaker(article, {
    lang: 'en', // the fallback when no language is detected
    detectLanguage: true,
});
```

See [Language detection](https://chialab.github.io/speaker/guide/language) for how it works, its options and browser support.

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
