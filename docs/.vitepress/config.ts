import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'JSONPlaceholder',
  description: 'A super fast fake REST API powered by Bun + Elysia.js',
  
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['meta', { name: 'theme-color', content: '#646cff' }],
  ],

  themeConfig: {
    logo: '/logo.svg',
    
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'API Reference', link: '/api/' },
      { text: 'Examples', link: '/examples/' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Introduction',
          items: [
            { text: 'Getting Started', link: '/guide/getting-started' },
            { text: 'Quick Start', link: '/guide/quick-start' },
            { text: 'Use Cases', link: '/guide/use-cases' },
          ]
        },
        {
          text: 'Advanced',
          items: [
            { text: 'Performance', link: '/guide/performance' },
            { text: 'Configuration', link: '/guide/configuration' },
          ]
        }
      ],
      
      '/api/': [
        {
          text: 'API Reference',
          items: [
            { text: 'Overview', link: '/api/' },
            { text: 'Authentication', link: '/api/authentication' },
            { text: 'Error Handling', link: '/api/errors' },
          ]
        },
        {
          text: 'Resources',
          items: [
            { text: 'Users', link: '/api/users' },
            { text: 'Posts', link: '/api/posts' },
            { text: 'Comments', link: '/api/comments' },
            { text: 'Albums', link: '/api/albums' },
            { text: 'Photos', link: '/api/photos' },
            { text: 'Todos', link: '/api/todos' },
          ]
        }
      ],

      '/examples/': [
        {
          text: 'Examples',
          items: [
            { text: 'Overview', link: '/examples/' },
            { text: 'JavaScript/Fetch', link: '/examples/javascript' },
            { text: 'cURL', link: '/examples/curl' },
            { text: 'Python', link: '/examples/python' },
            { text: 'Node.js', link: '/examples/nodejs' },
          ]
        }
      ]
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/your-username/jsonplaceholder.dev' }
    ],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2025 JSONPlaceholder'
    },

    editLink: {
      pattern: 'https://github.com/your-username/jsonplaceholder.dev/edit/main/docs/:path',
      text: 'Edit this page on GitHub'
    },

    search: {
      provider: 'local'
    }
  },

  markdown: {
    theme: {
      light: 'github-light',
      dark: 'github-dark'
    },
    lineNumbers: true
  }
})