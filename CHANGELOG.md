# @chialab/speaker

## 3.7.0

### Minor Changes

- 77137c6: Add language detection. The new `detectLanguage` option of the `Speaker` detects the language of the text that has no `lang` set inside the root element, block by block and then sentence by sentence, with the browser Language Detector API or with another backend; a detected language is used only when it is confident and a voice can speak it, otherwise the `lang` option is used as before. The same detection is exported as `detectLanguage(text, options)`, together with `checkLanguageDetectorSupport()`, `getLanguageDetectorAvailability()`, `builtInLanguageDetector` and `hasVoice(lang)`, which tells whether a voice can speak a language.

## 3.6.1

### Patch Changes

- 040ad15: Fix typings.

## 3.6.0

### Minor Changes

- ddd9ffb: Collect remote voices instead of filtering them out, and deprioritize voices known to not dispatch boundary events (Google ones) which are now used only as fallback.
- ddd9ffb: Add a `sentence` event, triggered when an utterance starts speaking. Utterances are now scoped to a single sentence, so the current sentence can be highlighted even when the voice does not dispatch boundary events.

### Patch Changes

- 6283979: Use the node range for alternative texts, instead of computing offsets from the alternative text length.
- 220880f: Remove utterance if it doesn't have an available voice.

## 3.5.5

### Patch Changes

- 499c356: Skip "other symbols" punctuaction.

## 3.5.4

### Patch Changes

- ba31732: New speech package

## 3.5.3

### Patch Changes

- b605b60: missing a good german voice

## 3.5.2

### Patch Changes

- e54c2de: Local service filtering

## 3.5.1

### Patch Changes

- 9dc05a8: Split boundary tokens when punctuations only

## 3.5.0

### Minor Changes

- bc49a09: Rename `comparisonSymbolsWords` to `symbolsToWords`.

## 3.4.0

### Minor Changes

- 14aec58: Fix comparison symbols (< , >)

## 3.3.0

### Minor Changes

- 07a7147: Introducing `textFilterRegexp` and `textFilterReplacement` options.

### Patch Changes

- 9a2c28c: Fix highlights glitches in Safari.

## 3.2.3

### Patch Changes

- 0c488a6: Correctly check for abbreviation boundaries.

## 3.2.2

### Patch Changes

- ae780a2: Handle notable abbreviations on tokenizer

## 3.2.1

### Patch Changes

- 63dddd8: Add headings to block tags list.

## 3.2.0

### Minor Changes

- 2a7e4d4: Set default block types.

### Patch Changes

- 3808c8b: accept sentence end regexp as option

## 3.1.1

### Patch Changes

- 7ef07fa: Only check for offset parent.

## 3.1.0

### Minor Changes

- 30de9c3: Add support for inputs and textareas.

## 3.0.1

### Patch Changes

- 1af4ba6: Support generic `Element`s.

## 3.0.0

### Major Changes

- e242595: Use CSS highlights.

### Minor Changes

- 9d4ede3: Add `rewind` and `forward` methods.
- adb1850: Fix tokenization of selected ranges.

### Patch Changes

- 2e08e5f: Correctly check if element is part of a range when it preceeds and contains the range.
- 311c3fb: Allow custom regexp to check sentence ending.
- 8634b82: Fix absolute positioned elements.
- 86895b6: Support voice quality and type.
- 338f5ed: added check for void lang attribute for tokens
- 473ceda: Do not asynchronously load voice definitions to avoid loading issues with iOS Safari.
- 5d014ef: Avoid empty string lang
- 8a20d49: Handle inline elements inside SVG.

## 3.0.0-beta.9

### Patch Changes

- 473ceda: Do not asynchronously load voice definitions to avoid loading issues with iOS Safari.

## 3.0.0-beta.8

### Patch Changes

- 338f5ed: added check for void lang attribute for tokens

## 3.0.0-beta.7

### Patch Changes

- 5d014ef: Avoid empty string lang

## 3.0.0-beta.6

### Minor Changes

- 9d4ede3: Add `rewind` and `forward` methods.

## 3.0.0-beta.5

### Patch Changes

- 86895b6: Support voice quality and type.

## 3.0.0-beta.4

### Patch Changes

- 8634b82: Fix absolute positioned elements.

## 3.0.0-beta.3

### Patch Changes

- 8a20d49: Handle inline elements inside SVG.

## 3.0.0-beta.2

### Patch Changes

- 2e08e5f: Correctly check if element is part of a range when it preceeds and contains the range.
- 311c3fb: Allow custom regexp to check sentence ending.

## 3.0.0-beta.1

### Minor Changes

- adb1850: Fix tokenization of selected ranges.

## 3.0.0-beta.0

### Major Changes

- e242595: Use CSS highlights.

## 2.0.3

### Patch Changes

- 3d55884: Support `bundler` module resolution.

## 2.0.2

### Patch Changes

- 7a8a6a3: Stabilize utterance state

## 2.0.1

### Patch Changes

- 0ab04c0: Fixed a problem with speechSynthesis state.

## 2.0.0

### Major Changes

- 61ca9e3: Use a more performant builtin tokenizer for text2speech.
