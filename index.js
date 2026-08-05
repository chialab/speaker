import { Speaker } from './src/index';

const readButton = document.querySelector('#all');
const playButton = document.querySelector('#play');
const stopButton = document.querySelector('#stop');
const rateSelect = document.querySelector('#rate');
const prevTokenButton = document.querySelector('#prev_token');
const nextTokenButton = document.querySelector('#next_token');
const article = document.querySelector('article');
const speaker = new Speaker(article);
console.log(speaker);

speaker.setupHighlighter({
    boundaries: true,
    sentences: true,
});

readButton.addEventListener('click', async (event) => {
    event.stopPropagation();
    event.preventDefault();
    const selection = window.getSelection();
    const range = (selection.rangeCount && !selection.isCollapsed && selection.getRangeAt(0)) || null;
    speaker.play(range);
    selection.removeAllRanges();
});

playButton.addEventListener('click', (event) => {
    event.stopPropagation();
    event.preventDefault();

    if (speaker.paused) {
        speaker.play();
    } else {
        speaker.pause();
    }
});

stopButton.addEventListener('click', (event) => {
    event.stopPropagation();
    event.preventDefault();
    if (speaker.active) {
        speaker.cancel();
    }
});

rateSelect.addEventListener('change', (event) => {
    speaker.setRate(event.currentTarget.value);
});

prevTokenButton.addEventListener('click', (event) => {
    event.stopPropagation();
    event.preventDefault();
    if (speaker.active) {
        speaker.rewind();
    }
});

nextTokenButton.addEventListener('click', (event) => {
    event.stopPropagation();
    event.preventDefault();
    if (speaker.active) {
        speaker.forward();
    }
});

speaker.on('play', () => {
    playButton.disabled = false;
    playButton.textContent = 'pause';
    stopButton.disabled = false;
    prevTokenButton.disabled = false;
    nextTokenButton.disabled = false;
});

speaker.on('pause', () => {
    playButton.textContent = 'play_arrow';
});

speaker.on('cancel', () => {
    playButton.disabled = true;
    stopButton.disabled = true;
    prevTokenButton.disabled = true;
    nextTokenButton.disabled = true;
});

speaker.on('end', () => {
    playButton.disabled = true;
    stopButton.disabled = true;
    prevTokenButton.disabled = true;
    nextTokenButton.disabled = true;
});

speaker.on('error', (err) => {
    alert(err.message);
});

document.addEventListener('click', (event) => {
    if (event.target.closest('button')) {
        event.preventDefault();
    }
});

document.addEventListener('touchend', (event) => {
    if (event.target.closest('button')) {
        event.preventDefault();
        event.target.dispatchEvent(new Event('click'));
    }
});
