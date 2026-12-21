# Playback

A `Speaker` controls the reading of its element with a few asynchronous methods. Use the toolbar of the demo to try them: every button calls one of the methods described below.

<SpeakerDemo label="Playback demo">
    <p>
        The first sentence of the paragraph. The second sentence comes right after it.
        Then a third one, a little bit longer than the others, to try the rate of the reading.
    </p>
    <p>
        A new paragraph starts a new block. Use the previous and next buttons to jump between sentences,
        or select some words with the mouse and press play to read only them.
    </p>
</SpeakerDemo>

## Play and resume

`play()` starts the reading from the beginning of the element. When the reading is paused, it resumes it from where it stopped.

```js
await speaker.play();
```

The returned promise resolves when the whole content has been read (or the reading has been canceled), not when the reading starts: use the [`play` event](./events) to know when the voice starts speaking.

### Read a part of the content

Pass a [`Range`](https://developer.mozilla.org/en-US/docs/Web/API/Range) to read only a part of the element, for instance the text selected by the user:

```js
const selection = window.getSelection();
const range = selection.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0) : null;

await speaker.play(range);
```

A new range always starts a new reading, even if the speaker is already speaking.

## Pause and stop

```js
await speaker.pause(); // pause the reading, play() resumes it
await speaker.cancel(); // stop the reading, play() restarts it from the beginning
```

Both methods throw if there is no active reading: check the `active` flag before calling them.

```js
if (speaker.active) {
    await speaker.cancel();
}
```

## Move between sentences

While reading, `rewind()` moves back to the beginning of the previous sentence and `forward()` moves on to the next one:

```js
await speaker.rewind();
await speaker.forward();
```

## Rate

The rate is set in the constructor options and can be changed at any time with `setRate()`. If the speaker is reading, the reading restarts with the new rate.

```js
const speaker = new Speaker(article, { rate: 1.25 });

await speaker.setRate(1.5);
```

The range of accepted values depends on the voice: between `0.5` and `2` all voices sound natural.

## State

| Property  | Type      | Description                                                   |
| --------- | --------- | ------------------------------------------------------------- |
| `active`  | `boolean` | The speaker is reading, or a reading is paused.               |
| `paused`  | `boolean` | The reading is paused.                                        |
| `rate`    | `number`  | The current rate.                                             |
| `lang`    | `string`  | The default language, used for the elements without `lang`.   |

::: warning One voice at a time
Speech synthesis is a single queue for the whole page: when two speakers are on the same page, starting one stops the other. Cancel the active speaker before starting a new one.
:::
