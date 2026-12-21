# Voices

Speaker uses the voices of the browser. They depend on the operating system, on the browser and on the languages installed by the user: the same page can sound very differently on two devices. The table below lists the voices of the browser you are using now. Press play to listen to a voice, or edit the sample text.

<VoicesList />

## How a voice is chosen

For every piece of text, Speaker looks for a voice in this order:

1. the voices for the exact language of the text (`en-GB`), then for the language without region (`en`);
2. among those, the first available voice listed in the [`--voice`](./content#voices) property of the element;
3. otherwise, the best [recommended voice](#recommended-voices) of the type requested by [`--voice-type`](./content#voices), if any;
4. otherwise, the best recommended voice of any type;
5. otherwise, the first voice of the language.

Voices that do not dispatch `boundary` events are used only when there are no other voices for the language, or when they are explicitly requested with `--voice`. When no voice is found, the text is skipped and a warning is logged in the console.

## Voices without words

Some voices, like the Google voices of Chrome, do not dispatch `boundary` events: with them, Speaker cannot know which word is being spoken. Reading and highlighting of blocks and sentences still work, since every sentence is spoken by a separate utterance and dispatches a `sentence` event when it starts. The column _Words_ of the table above shows which voices are affected.

## Local and remote voices

Some voices run on the device, others are online services of the browser vendor: remote voices usually sound better, but they need a network connection and may take a while to start. Speaker uses both.

## Recommended voices

The library includes a list of recommended voices for each language, with their gender and their quality, generated from the [Readium Speech](https://github.com/readium/speech) project. It is used to pick a good default and to honor `--voice-type`.

```js
import { voices } from '@chialab/speaker';

// [name, lang, gender, quality]
console.log(voices.it[0]);
// ['Microsoft Elsa Online (Natural) - Italian (Italy)', 'it-IT', 'female', 4]
```

Quality goes from `1` (low) to `4` (very high).

## List the voices

`getVoices()` returns a promise with the voices of the browser. Some browsers load them asynchronously: the promise waits for them, and rejects after a timeout if the browser has none.

```js
import { getVoices } from '@chialab/speaker';

const timeout = 2000; // milliseconds
const onlyLocal = false; // exclude remote voices

const voices = await getVoices(timeout, onlyLocal);
```

The result is cached: the first call decides the timeout and the filter for the whole page.
