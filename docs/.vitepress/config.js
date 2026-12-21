import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';

// https://vitepress.dev/reference/site-config
export default defineConfig({
    title: 'Speaker',
    description: 'A text2speech implementation for HTML documents.',
    base: '/speaker/',
    outDir: '../public',
    appearance: 'force-auto',

    head: [
        ['link', { rel: 'icon', href: '/speaker/favicon.png' }],
        [
            'script',
            {},
            `var _paq = window._paq = window._paq || [];
    /* tracker methods like "setCustomDimension" should be called before "trackPageView" */
    _paq.push(["setDomains", ["*.chialab.github.io/dna","*.chialab.github.io/loock","*.chialab.github.io/rna","*.chialab.github.io/speaker"]]);
    _paq.push(["disableCookies"]);
    _paq.push(['trackPageView']);
    _paq.push(['enableLinkTracking']);
    (function() {
        var u="https://analytics.chialab.io/";
        _paq.push(['setTrackerUrl', u+'matomo.php']);
        _paq.push(['setSiteId', '2']);
        var d=document, g=d.createElement('script'), s=d.getElementsByTagName('script')[0];
        g.async=true; g.src=u+'matomo.js'; s.parentNode.insertBefore(g,s);
    })();`,
        ],
    ],

    vite: {
        resolve: {
            alias: {
                // the demos of the documentation always run the sources of the library.
                '@chialab/speaker': fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
            },
        },
    },

    themeConfig: {
        logo: '/chialab.svg',

        search: {
            provider: 'local',
        },

        editLink: {
            pattern: 'https://github.com/chialab/speaker/edit/main/docs/:path',
            text: 'Suggest changes to this page',
        },

        // https://vitepress.dev/reference/default-theme-config
        nav: [
            {
                text: 'Home',
                link: '/',
            },
            {
                text: 'Guide',
                link: '/guide/',
            },
            {
                text: 'Ecosystem',
                items: [
                    { text: 'DNA', link: 'https://chialab.github.io/dna/' },
                    { text: 'Loock', link: 'https://chialab.github.io/loock/' },
                    { text: 'RNA', link: 'https://chialab.github.io/rna/' },
                    { text: 'Synapse', link: 'https://chialab.github.io/synapse/' },
                    { text: 'Catalog', link: 'https://catalog.chialab.io/' },
                ],
            },
            {
                text: 'Chialab',
                link: 'https://www.chialab.it',
            },
        ],

        sidebar: [
            {
                text: 'Get started',
                link: '/guide/',
            },
            {
                text: 'Guide',
                items: [
                    {
                        text: 'Playback',
                        link: '/guide/playback',
                    },
                    {
                        text: 'Highlight',
                        link: '/guide/highlight',
                    },
                    {
                        text: 'Events',
                        link: '/guide/events',
                    },
                    {
                        text: 'Preparing the content',
                        link: '/guide/content',
                    },
                    {
                        text: 'Sentences and words',
                        link: '/guide/tokenizer',
                    },
                    {
                        text: 'Voices',
                        link: '/guide/voices',
                    },
                    {
                        text: 'Language detection',
                        link: '/guide/language',
                    },
                ],
            },
            {
                text: 'Integration',
                items: [
                    {
                        text: 'Build a player',
                        link: '/guide/player',
                    },
                ],
            },
            {
                text: 'Reference',
                items: [
                    {
                        text: 'API',
                        link: '/guide/api',
                    },
                ],
            },
        ],

        socialLinks: [
            {
                icon: 'github',
                link: 'https://github.com/chialab/speaker',
            },
        ],

        footer: {
            message: 'A text2speech implementation for HTML documents.',
            copyright: `© ${new Date().getFullYear()} Chia Lab Srl. MIT license.`,
        },
    },
    lastUpdated: true,
});
