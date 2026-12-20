# Events

A speaker dispatches events while it reads: use them to update the interface of a player, to show captions or to sync other parts of the page with the reading. Press play and watch the log of the events below the text.

<SpeakerDemo log label="Events demo">
    <p>
        Each sentence dispatches a sentence event. Each word dispatches a boundary event, if the voice supports it.
        Pause, resume and stop the reading to see the other events.
    </p>
</SpeakerDemo>

## Listen to events

Add listeners with `on()` and remove them with `off()`:

```js
const onBoundary = ({ token, sentence, block }) => {
    console.log(token.text);
};

speaker.on('boundary', onBoundary);
speaker.off('boundary', onBoundary);
```

Listeners can be `async`: the speaker waits for the promise returned by a listener before calling the next one.

## Event types

| Event      | Data                          | Dispatched when                                                                |
| ---------- | ----------------------------- | ------------------------------------------------------------------------------ |
| `loading`  | –                             | A reading is starting: the content is being tokenized and the voices loaded.   |
| `play`     | –                             | The voice starts speaking, or resumes after a pause.                           |
| `pause`    | –                             | The reading has been paused.                                                   |
| `sentence` | `{ sentence, block }`         | The voice starts reading a new sentence.                                       |
| `boundary` | `{ token, sentence, block }`  | The voice starts reading a new word. Not dispatched by every voice.            |
| `end`      | –                             | The whole content has been read.                                               |
| `cancel`   | –                             | The reading has been stopped with `cancel()`.                                  |
| `error`    | `Error`                       | The reading failed, e.g. because the browser has no voices.                    |

## Tokens

The `sentence` and `boundary` events carry **tokens**: plain objects that describe a piece of text and its position in the DOM.

```ts
interface Token {
    startNode: Node;
    startOffset: number;
    endNode: Node;
    endOffset: number;
}

// a word
interface BoundaryToken extends Token {
    type: 1;
    text: string;
    lang: string | null;
    voice: string | null;
    voiceType: string | null;
}

// a sentence or a block
interface SentenceToken extends Token {
    type: 2;
    tokens: BoundaryToken[];
}

interface BlockToken extends Token {
    type: 4;
    tokens: BoundaryToken[];
}
```

The text of a sentence is the text of its words:

```js
speaker.on('sentence', ({ sentence }) => {
    caption.textContent = sentence.tokens.map((token) => token.text).join(' ');
});
```

## Sentence and boundary

Not every voice dispatches an event for each word (see [Voices](./voices)). To keep track of the reading with any voice, Speaker splits the speech in one utterance per sentence and dispatches `sentence` when each of them starts: listen to `sentence` for the coarse progress and to `boundary` for the words.

```js
speaker.on('sentence', ({ sentence, block }) => {
    // always dispatched
});

speaker.on('boundary', ({ token, sentence, block }) => {
    // only with voices that support boundary events
});
```

## Playback state

`play`, `pause`, `end`, `cancel` and `error` are enough to keep the controls of a player in sync with the speaker:

```js
speaker.on('play', () => {
    playButton.textContent = 'Pause';
    stopButton.disabled = false;
});

speaker.on('pause', () => {
    playButton.textContent = 'Play';
});

for (const type of ['end', 'cancel', 'error']) {
    speaker.on(type, () => {
        playButton.textContent = 'Play';
        stopButton.disabled = true;
    });
}
```

See [Build a player](./player) for a complete example.
