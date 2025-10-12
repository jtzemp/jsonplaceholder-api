---
layout: home

hero:
  name: "JSONPlaceholder"
  text: "Fast Fake REST API"
  tagline: Powered by Bun + Elysia.js for maximum performance
  image:
    src: /logo-large.png
    alt: JSONPlaceholder
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: API Reference
      link: /api/
    - theme: alt
      text: View on GitHub
      link: https://github.com/your-username/jsonplaceholder.dev

features:
  - icon: 🔥
    title: Blazing Fast
    details: Built with Bun and Elysia.js for maximum performance. Optimized for speed with in-memory storage.
  
  - icon: 📊
    title: 6 Resource Types
    details: Users, Posts, Comments, Albums, Photos, and Todos with proper relationships between resources.
    
  - icon: 🔗
    title: Full REST API
    details: Complete CRUD operations with GET, POST, PUT, PATCH, DELETE methods for all resources.
    
  - icon: 🎯
    title: JSONPlaceholder Compatible
    details: Drop-in replacement for testing and prototyping. Same endpoints and data structure.
    
  - icon: 🚀
    title: CORS Enabled
    details: Ready for frontend development with CORS support for all origins and methods.
    
  - icon: 💾
    title: In-Memory Storage
    details: Data resets on restart, perfect for testing. No database setup required.
---

## Quick Example

Try it out with a simple fetch request:

```javascript
// Get all posts
fetch('http://localhost:3000/posts')
  .then(response => response.json())
  .then(posts => console.log(posts))

// Create a new post
fetch('http://localhost:3000/posts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'My New Post',
    body: 'This is the content of my new post',
    userId: 1
  })
})
.then(response => response.json())
.then(newPost => console.log(newPost))
```

## Available Resources

| Resource | Count | Description |
|----------|--------|-------------|
| 👥 Users | 10 | User accounts with profile information |
| 📝 Posts | 100 | Blog posts (10 per user) |
| 💬 Comments | 500 | Post comments (5 per post) |
| 📷 Albums | 100 | Photo albums (10 per user) |
| 🖼️ Photos | 5000 | Photos (50 per album) |
| ✅ Todos | 200 | Todo items (20 per user) |

## Base URL

::: code-group

```bash [Local Development]
http://localhost:3000
```

```bash [Production]
https://jsonplaceholder.dev
```

:::