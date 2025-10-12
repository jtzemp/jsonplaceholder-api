# Examples

This section contains practical examples of how to use the JSONPlaceholder API in different programming languages and tools.

## Available Examples

- **[JavaScript/Fetch](/examples/javascript)** - Using the modern Fetch API
- **[cURL](/examples/curl)** - Command line examples
- **[Python](/examples/python)** - Using the requests library
- **[Node.js](/examples/nodejs)** - Server-side JavaScript

## Common Patterns

### Basic CRUD Operations

Most examples follow the same pattern for CRUD operations:

1. **Create** (POST) - Add new resources
2. **Read** (GET) - Retrieve resources  
3. **Update** (PUT/PATCH) - Modify existing resources
4. **Delete** (DELETE) - Remove resources

### Error Handling

Always handle potential errors in your API calls:

```javascript
try {
  const response = await fetch('http://localhost:3000/posts/1');
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const post = await response.json();
  console.log(post);
} catch (error) {
  console.error('Error fetching post:', error);
}
```

### Working with Relationships

JSONPlaceholder supports resource relationships:

- Users have posts, albums, and todos
- Posts have comments
- Albums have photos

```javascript
// Get a user's posts
const userPosts = await fetch('http://localhost:3000/users/1/posts')
  .then(res => res.json());

// Get post comments
const comments = await fetch('http://localhost:3000/posts/1/comments')
  .then(res => res.json());
```

## Testing Tips

- Use the API to test your error handling with non-existent IDs
- Try different HTTP methods to understand the full CRUD operations
- Test pagination by requesting different ranges of resources
- Practice with filtering using query parameters

## Base URLs

Remember to use the appropriate base URL for your environment:

::: code-group

```javascript [Development]
const BASE_URL = 'http://localhost:3000';
```

```javascript [Production]
const BASE_URL = 'https://jsonplaceholder.dev';
```

:::