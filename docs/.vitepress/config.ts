/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { SidebarItemType } from '@viteplus/versions';

/**
 * Imports
 */

import { defineVersionedConfig } from '@viteplus/versions';

/**
 * The untitled first group of every sidebar.
 *
 * @remarks
 * VitePress draws a divider between top-level groups,
 * so keeping these two links in one group without a title sets them apart from the rest of the tree.
 */

const startGroup: SidebarItemType = {
    items: [
        { text: 'Getting Started', link: '/guide/' },
        { text: 'Release Notes', link: '/release' }
    ]
};

/**
 * The matcher reference, which has the same pages in every version.
 */

const matchersGroup: SidebarItemType = {
    text: 'Matchers',
    collapsed: false,
    base: '/matchers/',
    items: [
        { text: 'Equality', link: 'equality' },
        { text: 'Numbers', link: 'numbers' },
        { text: 'Strings', link: 'strings' },
        { text: 'Objects & Arrays', link: 'objects' },
        { text: 'Functions & Errors', link: 'functions' },
        { text: 'Mocks & Spies', link: 'mocks' }
    ]
};

/**
 * The sidebar of an archived line.
 *
 * @remarks
 * A version key does not inherit from `root`,
 * so every archived line names this tree rather than linking the guide pages that only the current line has.
 */

const archivedSidebar: Array<SidebarItemType> = [
    startGroup,
    {
        text: 'Guide',
        items: [
            { text: 'Modifiers', link: '/guide/modifiers' },
            { text: 'Asymmetric Matchers', link: '/guide/asymmetric' }
        ]
    },
    matchersGroup
];

/**
 * Doc config
 */

export default defineVersionedConfig({
    title: 'xJet-expect',
    base: '/xJet-expect/',
    description: 'xJet-Expect: Powerful Assertions for Seamless xJet Testing',
    head: [
        [ 'link', { rel: 'icon', type: 'image/png', href: '/xJet-expect/logo.png' }],
        [ 'meta', { name: 'theme-color', content: '#ff7e17' }],
        [ 'script', { async: '', src: 'https://www.googletagmanager.com/gtag/js?id=G-LZ4KRNH629' }],
        [
            'script', {},
            'window.dataLayer = window.dataLayer || [];function gtag(){ dataLayer.push(arguments); }gtag(\'js\', new Date());gtag(\'config\', \'G-LZ4KRNH629\');'
        ]
    ],
    versionsConfig: {
        current: 'v3.0.x',
        versionSwitcher: false
    },
    themeConfig: {
        logo: '/logo.png',

        search: {
            provider: 'local'
        },

        nav: [
            { text: 'Home', link: '/' },
            { text: 'Guide', link: '/guide/' },
            {
                text: 'Matchers',
                items: [
                    { text: 'Equality', link: '/matchers/equality' },
                    { text: 'Numbers', link: '/matchers/numbers' },
                    { text: 'Strings', link: '/matchers/strings' },
                    { text: 'Objects & Arrays', link: '/matchers/objects' },
                    { text: 'Functions & Errors', link: '/matchers/functions' },
                    { text: 'Mocks & Spies', link: '/matchers/mocks' }
                ]
            },
            { component: 'VersionSwitcher' }
        ],

        sidebar: {
            root: [
                startGroup,
                {
                    text: 'Guide',
                    items: [
                        { text: 'Modifiers', link: '/guide/modifiers' },
                        { text: 'Asymmetric Matchers', link: '/guide/asymmetric' },
                        { text: 'Assertion Count', link: '/guide/assertion-count' }
                    ]
                },
                matchersGroup
            ],
            'v2.1.x': archivedSidebar,
            'v2.0.x': archivedSidebar,
            'v1.0.x': archivedSidebar
        },

        socialLinks: [
            { icon: 'github', link: 'https://github.com/remotex-labs/xJet-expect' },
            { icon: 'npm', link: 'https://www.npmjs.com/package/@remotex-labs/xjet-expect' }
        ],

        docFooter: {
            prev: true,
            next: true
        },

        footer: {
            message: 'Released under the Mozilla Public License 2.0',
            copyright: `Copyright © ${ new Date().getFullYear() } @remotex-labs/xjet Contributors`
        }
    }
});
