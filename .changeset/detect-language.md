---
"@chialab/speaker": minor
---

Add language detection. The new `detectLanguage` option of the `Speaker` detects the language of the text that has no `lang` set inside the root element, block by block and then sentence by sentence, with the browser Language Detector API or with another backend; a detected language is used only when it is confident and a voice can speak it, otherwise the `lang` option is used as before. The same detection is exported as `detectLanguage(text, options)`, together with `checkLanguageDetectorSupport()`, `getLanguageDetectorAvailability()`, `builtInLanguageDetector` and `hasVoice(lang)`, which tells whether a voice can speak a language.
