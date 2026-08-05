---
"@chialab/speaker": minor
---

Add `EspeakAdapter`, a plug-and-play adapter which uses eSpeak NG compiled to WebAssembly instead of the native browser SpeechSynthesis API. The `Speaker` constructor now accepts a `SpeechAdapter` instance via the `adapter` option (defaults to the existing native `Adapter`), so any engine implementing the `SpeechAdapter` interface can be used interchangeably. Using `EspeakAdapter` requires installing the optional `@echogarden/espeak-ng-emscripten` peer dependency.
