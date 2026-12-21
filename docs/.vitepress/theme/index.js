import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import Footer from './components/Footer.vue';
import SpeakerDemo from './components/SpeakerDemo.vue';
import TokenViewer from './components/TokenViewer.vue';
import VoicesList from './components/VoicesList.vue';
import './theme.css';
import './speaker.css';

export default {
    extends: DefaultTheme,
    Layout() {
        return h(DefaultTheme.Layout, null, {
            'layout-bottom': () => h(Footer),
        });
    },
    enhanceApp({ app }) {
        app.component('SpeakerDemo', SpeakerDemo);
        app.component('TokenViewer', TokenViewer);
        app.component('VoicesList', VoicesList);
    },
};
