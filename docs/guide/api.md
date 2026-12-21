# API

## Speaker

```ts
import { Speaker } from '@chialab/speaker';

const speaker = new Speaker(element: HTMLElement, options?: Partial<SpeakerOptions>);
```

### Options

| Option                  | Type                                               | Default                                                  | Description                                                                                                |
| ----------------------- | -------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `rate`                  | `number`                                           | `1`                                                      | The initial rate of the reading.                                                                           |
| `lang`                  | `string`                                           | The `lang` of the document, or the browser language      | The language of the text without a `lang` attribute.                                                       |
| `root`                  | `string \| Element`                                | The document element                                     | The element, or a selector of the closest ancestor, where `lang` attributes are looked up.                 |
| `ignore`                | `string \| (node: Node) => boolean \| CheckRule[]` | `'[aria-hidden]'`                                        | The content to skip. See [Ignored content](./content#ignored-content).                                     |
| `altAttributes`         | `string[]`                                         | `['aria-label', 'aria-labelledby', 'alt', 'data-mathml']` | The attributes read for elements without text. See [Alternative texts](./content#alternative-texts).       |
| `sentenceEndRegexp`     | `RegExp`                                           | `/[.!?:](\s+\|$)/`                                       | Where a sentence ends. See [Sentences](./tokenizer#sentences).                                             |
| `notableAbbreviations`  | `Record<string, string[]>`                         | The abbreviations of the library                         | Abbreviations that do not end a sentence. See [Abbreviations](./tokenizer#abbreviations).                  |
| `textFilterRegexp`      | `RegExp`                                           | Punctuation and pictographic symbols                     | Characters replaced before speaking. See [Punctuation and symbols](./tokenizer#punctuation-and-symbols).   |
| `textFilterReplacement` | `string \| (substring: string) => string`          | `','`                                                    | The replacement of the filtered characters.                                                                |
| `symbolsToWords`        | `Record<string, Record<string, string>>`           | `<` and `>` in six languages                             | Symbols read as words, per language.                                                                       |

### Properties

| Property | Type      | Description                                      |
| -------- | --------- | ------------------------------------------------ |
| `active` | `boolean` | The speaker is reading, or a reading is paused.  |
| `paused` | `boolean` | The reading is paused.                           |
| `rate`   | `number`  | The current rate.                                |
| `lang`   | `string`  | The default language.                            |

### Methods

| Method                               | Description                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `play(range?: Range): Promise<void>` | Start a reading, of the whole element or of a range, or resume a paused one. Resolves at the end. |
| `pause(): Promise<void>`             | Pause the reading. Throws if there is no active reading.                                          |
| `cancel(): Promise<void>`            | Stop the reading. Throws if there is no active reading.                                           |
| `rewind(): Promise<void>`            | Move to the previous sentence. Throws if there is no active reading.                              |
| `forward(): Promise<void>`           | Move to the next sentence. Throws if there is no active reading.                                  |
| `setRate(rate: number): Promise<void>` | Change the rate, restarting an active reading.                                                  |
| `restart(): Promise<void>`           | Restart an active reading.                                                                        |
| `setupHighlighter(options)`          | Highlight blocks, sentences and words. See [Highlight](./highlight).                              |
| `on(type, listener)`                 | Add an event listener. See [Events](./events).                                                    |
| `off(type, listener)`                | Remove an event listener.                                                                         |

## Functions

| Export                                         | Description                                                                                    |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `checkSupport(): boolean`                      | Whether the browser supports speech synthesis.                                                 |
| `getVoices(timeout?, onlyLocal?)`              | The voices of the browser. See [List the voices](./voices#list-the-voices).                    |
| `tokenize(element, whatToShow?, options?)`     | Split an element in tokens. See [The tokenizer](./tokenizer#the-tokenizer).                    |

## Classes

| Export        | Description                                                                         |
| ------------- | ----------------------------------------------------------------------------------- |
| `Speaker`     | Read an element aloud.                                                              |
| `TokenWalker` | Move back and forth between the tokens of an element.                               |
| `Utterance`   | A piece of text spoken by a single voice, used internally by the speaker.           |
| `Adapter`     | The bridge between utterances and the speech synthesis of the browser.              |

## Data

| Export      | Description                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------- |
| `TokenType` | The token types: `BOUNDARY` (`1`), `SENTENCE` (`2`), `BLOCK` (`4`) and `ALL` (`7`).               |
| `voices`    | The recommended voices for each language. See [Recommended voices](./voices#recommended-voices).  |
| `abbrs`     | The notable abbreviations for each language. See [Abbreviations](./tokenizer#abbreviations).      |
