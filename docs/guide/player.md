# Build a player

This page puts together [playback](./playback), [highlight](./highlight) and [events](./events) in a reading toolbar for an article: the same player used by the demos of this documentation.

<SpeakerDemo log label="Player demo">
    <h3>Reading out loud</h3>
    <p>
        Reading a text aloud helps people with low vision, dyslexia or a temporary impairment, but also
        whoever wants to rest their eyes, or to follow a text while doing something else.
    </p>
    <p>
        A good player is easy to find and to use with the keyboard. It tells what it is doing,
        it lets the reader move between sentences and change the speed, and it never starts by itself.
    </p>
    <p lang="it-IT">
        Un buon lettore rispetta anche la lingua del testo: questo paragrafo è letto con una voce italiana.
    </p>
</SpeakerDemo>

## Markup

A toolbar with a few buttons, and the article to read. Icon buttons need an accessible name.

```html
<div role="toolbar" aria-label="Read the article">
    <button type="button" id="play">Play</button>
    <button type="button" id="stop" disabled>Stop</button>
    <button type="button" id="rewind" disabled>Previous sentence</button>
    <button type="button" id="forward" disabled>Next sentence</button>
    <label>
        Speed
        <select id="rate">
            <option value="0.75">0.75×</option>
            <option value="1" selected>1×</option>
            <option value="1.5">1.5×</option>
            <option value="2">2×</option>
        </select>
    </label>
    <p id="status" role="status"></p>
</div>

<article>
    <!-- ... -->
</article>
```

## Script

```js
import { checkSupport, Speaker } from '@chialab/speaker';

const toolbar = document.querySelector('[role="toolbar"]');
const article = document.querySelector('article');
const playButton = document.querySelector('#play');
const stopButton = document.querySelector('#stop');
const rewindButton = document.querySelector('#rewind');
const forwardButton = document.querySelector('#forward');
const rateSelect = document.querySelector('#rate');
const status = document.querySelector('#status');

if (!checkSupport()) {
    // the browser cannot speak: do not show the player at all.
    toolbar.hidden = true;
}

const speaker = new Speaker(article);
speaker.setupHighlighter({
    sentences: true,
    boundaries: true,
});

// capture the selection before the click on the button collapses it.
let range = null;
playButton.addEventListener('pointerdown', () => {
    const selection = window.getSelection();
    range = selection.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0) : null;
});

playButton.addEventListener('click', () => {
    if (speaker.active && !speaker.paused && !range) {
        speaker.pause();
    } else {
        speaker.play(range);
    }
    range = null;
});

stopButton.addEventListener('click', () => speaker.active && speaker.cancel());
rewindButton.addEventListener('click', () => speaker.active && speaker.rewind());
forwardButton.addEventListener('click', () => speaker.active && speaker.forward());
rateSelect.addEventListener('change', () => speaker.setRate(Number(rateSelect.value)));

const setActive = (active) => {
    stopButton.disabled = !active;
    rewindButton.disabled = !active;
    forwardButton.disabled = !active;
};

speaker.on('loading', () => {
    status.textContent = 'Loading…';
});

speaker.on('play', () => {
    playButton.textContent = 'Pause';
    status.textContent = 'Reading';
    setActive(true);
});

speaker.on('pause', () => {
    playButton.textContent = 'Play';
    status.textContent = 'Paused';
});

for (const type of ['end', 'cancel', 'error']) {
    speaker.on(type, () => {
        playButton.textContent = 'Play';
        status.textContent = '';
        setActive(false);
    });
}

speaker.on('error', (error) => {
    status.textContent = error.message;
});
```

## Checklist

- **Never start by yourself.** Browsers block speech without a user gesture, and an unexpected voice is disorienting.
- **Keep the controls in sync** with the events, not with the clicks: the reading can end, fail or be canceled at any time.
- **Announce the state** with a `role="status"` region, for the users of screen readers.
- **Stop the reading** when the content goes away: a single page application must call `cancel()` before removing the article from the page.
- **One speaker at a time**: speech synthesis is shared by the whole page, so stop the active speaker before starting another one.
- **Respect the language** of the content with `lang` attributes, so every part is read with the right voice.

To use the player in a component framework, see [Frameworks](./frameworks).
