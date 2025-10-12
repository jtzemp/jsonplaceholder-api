# Getting Started

JSONPlaceholder is a fast, fake REST API built with Bun and Elysia.js. It's perfect for testing, prototyping, and learning how to consume REST APIs.

## Installation

### Prerequisites

- [Bun](https://bun.sh/) installed on your system

### Clone and Run

```bash
# Clone the repository
git clone https://github.com/your-username/jsonplaceholder.dev
cd jsonplaceholder.dev

# Install dependencies
bun install

# Start the server
bun run start

# Or start in development mode with auto-reload
bun run dev
```

### Using the Optimized Version

For maximum performance, use the optimized version:

```bash
# Start optimized server
bun run start:opt

# Or with development watch mode
bun run dev:opt

# For maximum throughput (disables CORS for benchmarking)
DISABLE_CORS=1 bun run start:opt
```

## First API Call

Once the server is running, you can make your first API call:

```bash
curl http://localhost:3000/
```

You'll get a response like this:

```json
{
  "message": "🚀 JSONPlaceholder - Powered by Bun + Elysia.js",
  "version": "2.0.0",
  "resources": {
    "posts": "100 posts",
    "comments": "500 comments",
    "albums": "100 albums",
    "photos": "5000 photos",
    "todos": "200 todos",
    "users": "10 users"
  },
  "endpoints": {
    "users": "/users",
    "posts": "/posts",
    "comments": "/comments",
    "albums": "/albums",
    "photos": "/photos",
    "todos": "/todos"
  }
}
```

## Quick Examples

### Get All Posts

```javascript
fetch('http://localhost:3000/posts')
  .then(response => response.json())
  .then(posts => console.log(posts))
```

### Get a Specific User

```javascript
fetch('http://localhost:3000/users/1')
  .then(response => response.json())
  .then(user => console.log(user))
```

### Create a New Post

```javascript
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

JSONPlaceholder provides 6 main resource types:

| Resource | Count | Description |
|----------|--------|-------------|
| **Users** | 10 | User accounts with profile information |
| **Posts** | 100 | Blog posts (10 per user) |
| **Comments** | 500 | Post comments (5 per post) |
| **Albums** | 100 | Photo albums (10 per user) |
| **Photos** | 5000 | Photos (50 per album) |
| **Todos** | 200 | Todo items (20 per user) |

## HTTP Methods

All resources support full CRUD operations:

- **GET** - Retrieve resource(s)
- **POST** - Create new resource
- **PUT** - Update entire resource
- **PATCH** - Partially update resource
- **DELETE** - Delete resource

## Postman Collection

For easy API testing, import our comprehensive Postman collection:

1. **Download** the collection: `collections/JSONPlaceholder.postman_collection.json`
2. **Import** into Postman: File > Import > Upload Files
3. **Configure** base URL: The collection uses `{{baseUrl}}` variable set to `http://localhost:3000`
4. **Start testing** all endpoints with pre-configured requests

### Collection Features
- ✅ Complete CRUD operations for all resources
- ✅ Query parameter examples (filtering)
- ✅ Sample request bodies
- ✅ Admin endpoints (reset functionality)
- ✅ Organized by resource type

## What's Next?

- Import the [Postman Collection](/collections/) to test all endpoints
- Explore the [API Reference](/api/) for detailed endpoint documentation
- Check out [Examples](/examples/) for more code samples
- Learn about [Performance](/guide/performance) optimizations
