# Get started

Speaker is a text-to-speech library for HTML documents. It reads the content of an element with the voices of the browser, through the [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API), and keeps track of what it is reading: the current block, sentence and word.

It is designed for documents rather than for plain strings:

- it walks the DOM in reading order and splits the text in **blocks** (paragraphs, headings, list items, cells…), **sentences** and **words**;
- it uses the `lang` attribute of each element to choose a voice for that language, and can [detect the language](./language) of the text without one;
- it reads the alternative texts of images and labelled elements, the values of form fields, and skips what is hidden;
- it can highlight what it is reading with the [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API), without changing the markup.

## Installation

::: code-group

```sh [npm]
npm i @chialab/speaker
```

```sh [yarn]
yarn add @chialab/speaker
```

```sh [pnpm]
pnpm add @chialab/speaker
```

:::

## Quick start

Create a `Speaker` for the element to read, set up the highlighter and start the playback:

```js
import { Speaker } from '@chialab/speaker';

const article = document.querySelector('article');
const speaker = new Speaker(article);

speaker.setupHighlighter({
    sentences: true,
    boundaries: true,
});

document.querySelector('#play').addEventListener('click', () => {
    speaker.play();
});
```

Then give a color to the highlights:

```css
::highlight(speaker-sentences-highlight) {
    background-color: #ffc800;
}

::highlight(speaker-boundaries-highlight) {
    background-color: #ff9300;
}
```

That is all it takes: the demo below runs exactly this code. Press play to listen to it.

<SpeakerDemo :controls="['play', 'stop']" label="Quick start demo">
    <p>
        Speaker reads the content of an element with the voices installed in the browser.
        While it speaks, the current sentence and the current word are highlighted.
    </p>
</SpeakerDemo>

::: tip
Speech synthesis must be started by a user gesture, like a click: browsers do not let a page speak on load.
:::

## Browser support

Speaker works in every browser that implements the [`speechSynthesis`](https://caniuse.com/speech-synthesis) interface. The voices are those available on the device: their number, quality and features change between operating systems and browsers. Some of them are online voices, which need a network connection.

Highlighting needs the [CSS Custom Highlight API](https://caniuse.com/mdn-api_highlight): where it is missing, the reading still works without highlights. Use `checkSupport()` to know whether the browser can speak at all:

```js
import { checkSupport } from '@chialab/speaker';

if (!checkSupport()) {
    playButton.hidden = true;
}
```

## Next steps

- [Playback](./playback): play, pause, stop, move between sentences and change the rate.
- [Highlight](./highlight): highlight blocks, sentences and words.
- [Events](./events): follow the reading from your code.
- [Preparing the content](./content): languages, voices and alternative texts.
- [Build a player](./player): put everything together in a reading toolbar.
