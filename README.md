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
speaker.cancel(); // Stop
```

### Adapters

By default, `Speaker` uses the native browser [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) API. You can swap it for any other engine implementing the `SpeechAdapter` interface by passing an `adapter` instance:

```js
import { Speaker, EspeakAdapter } from '@chialab/speaker';

const speaker = new Speaker(article, {
    adapter: new EspeakAdapter(),
});
```

#### eSpeak NG (WASM)

`EspeakAdapter` uses [eSpeak NG](https://github.com/espeak-ng/espeak-ng) compiled to WebAssembly to synthesize speech client-side, without depending on the browser's SpeechSynthesis support (or its installed voices). It exposes the same playback, pause/resume, rate and boundary/highlighting features as the native adapter, so it can be used as a drop-in replacement.

It requires the optional `@echogarden/espeak-ng-emscripten` peer dependency (a ~24MB WASM module, GPL-3.0 licensed), which is only downloaded by consumers that actually import `EspeakAdapter`:

```
npm i @echogarden/espeak-ng-emscripten
```

> [!NOTE]
> If your bundler tries to pre-process the `@echogarden/espeak-ng-emscripten` package (e.g. Vite's dependency
> pre-bundling), exclude it so it can locate its own `.data` file at runtime:
>
> ```js
> // vite.config.js
> export default {
>     optimizeDeps: {
>         exclude: ['@echogarden/espeak-ng-emscripten'],
>     },
> };
> ```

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

## Development

[![Build status](https://github.com/chialab/speaker/workflows/Main/badge.svg)](https://github.com/chialab/speaker/actions?query=workflow%3ABuild)
[![codecov](https://codecov.io/gh/chialab/speaker/branch/main/graph/badge.svg)](https://codecov.io/gh/chialab/speaker)

### Build

Install the dependencies

```
yarn
```

and run the `build` script:

```
yarn build
```

This will generate the ESM and CJS bundles in the `dist` folder and declaration files in the `types` folder.

---

## License

**Speaker** is released under the [MIT](https://github.com/chialab/speaker/blob/main/LICENSE) license.
