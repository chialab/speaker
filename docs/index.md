---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

title: Speaker
titleTemplate: A text2speech implementation for HTML documents

hero:
    text: 'Read aloud any HTML document'
    tagline: Speaker walks the DOM, splits it in blocks, sentences and words, and reads it with the voices of the browser while it highlights the text.
    actions:
        - theme: brand
          text: Get started
          link: /guide/
        - theme: alt
          text: Build a player
          link: /guide/player

features:
    - title: Made for documents
      details: Headings, paragraphs, lists, tables, images, form fields and MathML are read in the order of the page, with their alternative texts.
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="currentColor" d="M25.7 9.3l-7-7A.9.9 0 0 0 18 2H8a2 2 0 0 0-2 2v24a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V10a.9.9 0 0 0-.3-.7M18 4.4l5.6 5.6H18ZM24 28H8V4h8v6a2 2 0 0 0 2 2h6Z"/><path fill="currentColor" d="M10 22h12v2H10zm0-6h12v2H10z"/></svg>
      link: /guide/content
    - title: Highlight as it reads
      details: The current block, sentence and word are highlighted with the CSS Custom Highlight API, without touching the markup.
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="currentColor" d="M12 15h2v2h-2zm6 0h2v2h-2zm-3 0h2v2h-2zm-6 0h2v2H9zm-3 0h2v2H6zm15 0h2v2h-2zm3 0h2v2h-2z"/><path fill="currentColor" d="M28 6H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h24a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2m0 18H4V8h24Z"/></svg>
      link: /guide/highlight
    - title: Many languages, many voices
      details: Every element can declare its own language and voice, and Speaker picks the best voice available on the device for each one.
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="currentColor" d="M18 19h6v2h-6zm0-4h12v2H18zm0-4h12v2H18zm-4 10v-2H9v-2H7v2H2v2h8.215a8.6 8.6 0 0 1-2.216 3.977A9.3 9.3 0 0 1 6.552 23H4.333a10.9 10.9 0 0 0 2.145 3.297A14.7 14.7 0 0 1 3 28.127L3.702 30a16.4 16.4 0 0 0 4.29-2.336A16.5 16.5 0 0 0 12.299 30L13 28.127A14.7 14.7 0 0 1 9.521 26.3a10.3 10.3 0 0 0 2.729-5.3Z"/><path fill="currentColor" d="M10 13l-2.523-.553L13.5 2l6 10.447L17 13l-3.5-6Z"/></svg>
      link: /guide/voices
    - title: No dependencies
      details: A small library built on top of the Web Speech API of the browser, ready to be wrapped by any framework.
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="currentColor" d="m31 16l-7 7l-1.41-1.41L28.17 16l-5.58-5.59L24 9l7 7zM1 16l7-7l1.41 1.41L3.83 16l5.58 5.59L8 23l-7-7zm11.42 9.484L17.64 6l1.932.517L14.352 26z"/></svg>
      link: /guide/frameworks
---

<div class="container home-demo">

## Try it

Press play to listen to this page fragment, or select a few words to read only them.

<SpeakerDemo label="Home demo">
    <h3>The lighthouse</h3>
    <p>
        Every evening, a few minutes before sunset, the keeper climbed the hundred and twelve steps of the tower.
        He cleaned the lens, checked the oil and lit the lamp. Then he sat by the window and waited for the ships.
    </p>
    <p lang="it-IT">
        Ogni sera, pochi minuti prima del tramonto, il guardiano saliva i centododici gradini della torre.
    </p>
    <blockquote style="--voice-type: male">
        <p>A light is not for the keeper. It is for those who are still at sea.</p>
    </blockquote>
</SpeakerDemo>

</div>

<style>
.home-demo {
    margin: 0 auto;
    padding-top: 4rem;
    padding-bottom: 4rem;
}

.home-demo h2 {
    margin: 0 0 0.5rem;
    font-size: 1.5rem;
    font-weight: 600;
}
</style>
