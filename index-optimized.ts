import { Elysia } from 'elysia'
import { cors } from '@elysiajs/cors'
import {
  users,
  posts,
  comments,
  albums,
  photos,
  todos,
  type User,
  type Post,
  type Comment,
  type Album,
  type Photo,
  type Todo
} from './data'

// Optimized data structures using Maps for O(1) lookups
const userMap = new Map<number, User>()
const postMap = new Map<number, Post>()
const commentMap = new Map<number, Comment>()
const albumMap = new Map<number, Album>()
const photoMap = new Map<number, Photo>()
const todoMap = new Map<number, Todo>()

// Index maps for foreign key relationships - O(1) lookups
const postsByUser = new Map<number, Post[]>()
const commentsByPost = new Map<number, Comment[]>()
const albumsByUser = new Map<number, Album[]>()
const photosByAlbum = new Map<number, Photo[]>()
const todosByUser = new Map<number, Todo[]>()

// Environment configuration
const ENABLE_CACHE = Bun.env.ENABLE_CACHE === '1' || Bun.env.ENABLE_CACHE === undefined // Default to enabled
const CACHE_TTL_SECONDS = parseInt(Bun.env.CACHE_TTL || '300', 10) || 300 // 5 minutes in seconds
const CACHE_TTL = CACHE_TTL_SECONDS * 1000 // Convert to milliseconds
const DISABLE_CORS = Bun.env.DISABLE_CORS === '1'
const ENABLE_UPDATES = Bun.env.ENABLE_UPDATES === '1' // Default to disabled for public APIs

// Cache for expensive operations (only if caching is enabled)
const responseCache = ENABLE_CACHE ? new Map<string, { data: any; timestamp: number }>() : null
const stringCache = ENABLE_CACHE ? new Map<string, { payload: string; ts: number }>() : null

const DEFAULT_HEADERS = { 
  'content-type': 'application/json', 
  'X-Powered-By': 'Bun', 
  'Cache-Control': ENABLE_CACHE ? `public, max-age=${CACHE_TTL_SECONDS}` : 'no-cache, no-store, must-revalidate'
} as const

const noopPlugin = (app: Elysia) => app

function jsonResponse(data: any): Response {
  return new Response(JSON.stringify(data), { headers: DEFAULT_HEADERS })
}

function cachedJSONString(key: string, compute: () => any): Response {
  // If caching is disabled, always compute fresh data
  if (!ENABLE_CACHE || !stringCache) {
    const data = compute()
    const payload = typeof data === 'string' ? data : JSON.stringify(data)
    return new Response(payload, { headers: DEFAULT_HEADERS })
  }
  
  const cached = stringCache.get(key)
  const now = Date.now()
  if (cached && (now - cached.ts) < CACHE_TTL) {
    return new Response(cached.payload, { headers: DEFAULT_HEADERS })
  }
  const data = compute()
  const payload = typeof data === 'string' ? data : JSON.stringify(data)
  stringCache.set(key, { payload, ts: now })
  return new Response(payload, { headers: DEFAULT_HEADERS })
}

// Initialize data structures
function initializeDataStructures() {
  // Clear existing data
  userMap.clear()
  postMap.clear()
  commentMap.clear()
  albumMap.clear()
  photoMap.clear()
  todoMap.clear()
  postsByUser.clear()
  commentsByPost.clear()
  albumsByUser.clear()
  photosByAlbum.clear()
  todosByUser.clear()

  // Initialize users
  users.forEach(user => {
    userMap.set(user.id, { ...user })
    postsByUser.set(user.id, [])
    albumsByUser.set(user.id, [])
    todosByUser.set(user.id, [])
  })

  // Initialize posts
  posts.forEach(post => {
    const postCopy = { ...post }
    postMap.set(post.id, postCopy)
    postsByUser.get(post.userId)?.push(postCopy)
    commentsByPost.set(post.id, [])
  })

  // Initialize comments
  comments.forEach(comment => {
    const commentCopy = { ...comment }
    commentMap.set(comment.id, commentCopy)
    commentsByPost.get(comment.postId)?.push(commentCopy)
  })

  // Initialize albums
  albums.forEach(album => {
    const albumCopy = { ...album }
    albumMap.set(album.id, albumCopy)
    albumsByUser.get(album.userId)?.push(albumCopy)
    photosByAlbum.set(album.id, [])
  })

  // Initialize photos
  photos.forEach(photo => {
    const photoCopy = { ...photo }
    photoMap.set(photo.id, photoCopy)
    photosByAlbum.get(photo.albumId)?.push(photoCopy)
  })

  // Initialize todos
  todos.forEach(todo => {
    const todoCopy = { ...todo }
    todoMap.set(todo.id, todoCopy)
    todosByUser.get(todo.userId)?.push(todoCopy)
  })
}

// Initialize on startup
initializeDataStructures()

// Log configuration on startup
console.log('🚀 JSONPlaceholder API (OPTIMIZED) Configuration:')
console.log(`├─ CORS: ${DISABLE_CORS ? '❌ Disabled (Max Performance)' : '✅ Enabled (Browser Compatible)'}`)
console.log(`├─ Cache: ${ENABLE_CACHE ? '✅ Enabled' : '❌ Disabled (Always Fresh)'}`)
console.log(`├─ Cache TTL: ${CACHE_TTL_SECONDS}s (${Math.round(CACHE_TTL_SECONDS / 60)}min)`)
console.log(`├─ Updates: ${ENABLE_UPDATES ? '✅ Real Changes' : '🎭 Fake Responses (Read-Only)'}`)
console.log(`├─ Port: ${Bun.env.PORT || 3000}`)
console.log(`└─ Environment: ${Bun.env.NODE_ENV || 'development'}`)

// Optimized helper functions
function getCachedResponse(key: string): any | null {
  if (!ENABLE_CACHE || !responseCache) {
    return null
  }
  const cached = responseCache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }
  return null
}

function setCachedResponse(key: string, data: any): void {
  if (ENABLE_CACHE && responseCache) {
    responseCache.set(key, { data, timestamp: Date.now() })
  }
}

function getNextId(map: Map<number, any>): number {
  return Math.max(...map.keys()) + 1
}

// Helper functions for fake responses when ENABLE_UPDATES=0
function getFakeCreateResponse(data: any, resourceType: string): any {
  const nextId = Math.max(101, Date.now() % 10000) // Generate realistic fake ID
  return { id: nextId, ...data }
}

function getFakeUpdateResponse(originalData: any, updates: any): any {
  return { ...originalData, ...updates }
}

function getFakeDeleteResponse(): any {
  return {}
}

// Cache invalidation helper (only when updates are enabled)
function invalidateCacheIfNeeded(keys: string[]): void {
  if (ENABLE_UPDATES && ENABLE_CACHE) {
    keys.forEach(key => {
      responseCache?.delete(key)
      stringCache?.delete(key)
    })
  }
}

// Pre-computed static responses for frequently accessed endpoints
const apiInfoResponse = {
  message: '🚀 JSONPlaceholder - Powered by Bun + Elysia.js (OPTIMIZED)',
  version: '2.0.0',
  resources: {
    posts: `${posts.length} posts`,
    comments: `${comments.length} comments`,
    albums: `${albums.length} albums`,
    photos: `${photos.length} photos`,
    todos: `${todos.length} todos`,
    users: `${users.length} users`
  },
  endpoints: {
    users: '/users',
    posts: '/posts',
    comments: '/comments',
    albums: '/albums',
    photos: '/photos',
    todos: '/todos'
  },
  examples: {
    'Get all posts': 'GET /posts',
    'Get single post': 'GET /posts/1',
    'Get post comments': 'GET /posts/1/comments',
    'Get comments by post': 'GET /comments?postId=1',
    'Create new post': 'POST /posts',
    'Update post': 'PUT /posts/1',
    'Patch post': 'PATCH /posts/1',
    'Delete post': 'DELETE /posts/1'
  }
}

// Convert Maps to Arrays only when needed (cached)
const getAllUsers = () => Array.from(userMap.values())
const getAllPosts = () => Array.from(postMap.values())
const getAllComments = () => Array.from(commentMap.values())
const getAllAlbums = () => Array.from(albumMap.values())
const getAllPhotos = () => Array.from(photoMap.values())
const getAllTodos = () => Array.from(todoMap.values())

const app = new Elysia()
.use(DISABLE_CORS ? noopPlugin : cors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    headers: ['Content-Type']
  }))
  
  // Performance optimizations with minimal overhead
  .onAfterHandle(({ set, request }) => {
    set.headers['X-Powered-By'] = 'Bun'
    // Set cache headers based on configuration
    if (request.method === 'GET') {
      if (ENABLE_CACHE) {
        set.headers['Cache-Control'] = `public, max-age=${CACHE_TTL_SECONDS}`
      } else {
        set.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        set.headers['Pragma'] = 'no-cache'
        set.headers['Expires'] = '0'
      }
    }
  })
  
  // Root endpoint - static response
.get('/', () => new Response(JSON.stringify(apiInfoResponse), { headers: DEFAULT_HEADERS }))

  // Users endpoints - optimized
.get('/users', () => cachedJSONString('json_users_all', getAllUsers))
  
  .get('/users/:id', ({ params }) => {
    const id = +params.id // Faster than parseInt
    const user = userMap.get(id)
    if (!user) {
      throw new Error('User not found')
    }
    return user
  })
  
.get('/users/:id/posts', ({ params }) => {
    const id = +params.id
    return cachedJSONString(`json_posts_by_user:${id}`, () => postsByUser.get(id) || [])
  })
  
.get('/users/:id/albums', ({ params }) => {
    const id = +params.id
    return cachedJSONString(`json_albums_by_user:${id}`, () => albumsByUser.get(id) || [])
  })
  
.get('/users/:id/todos', ({ params }) => {
    const id = +params.id
    return cachedJSONString(`json_todos_by_user:${id}`, () => todosByUser.get(id) || [])
  })
  
  .post('/users', ({ body }) => {
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually create the user
      return getFakeCreateResponse(body, 'user')
    }
    
    const id = getNextId(userMap)
    const newUser = { id, ...body } as User
    userMap.set(id, newUser)
    postsByUser.set(id, [])
    albumsByUser.set(id, [])
    todosByUser.set(id, [])
    
    // Invalidate cache
    invalidateCacheIfNeeded(['users_all', 'json_users_all'])
    return newUser
  })
  
  .put('/users/:id', ({ params, body }) => {
    const id = +params.id
    const existingUser = userMap.get(id)
    if (!existingUser) {
      throw new Error('User not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually update the user
      return getFakeUpdateResponse({ id }, body)
    }
    
    const updatedUser = { id, ...body } as User
    userMap.set(id, updatedUser)
    
    // Invalidate cache
    invalidateCacheIfNeeded(['users_all', 'json_users_all'])
    return updatedUser
  })
  
  .patch('/users/:id', ({ params, body }) => {
    const id = +params.id
    const user = userMap.get(id)
    if (!user) {
      throw new Error('User not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually update the user
      return getFakeUpdateResponse(user, body)
    }
    
    const updatedUser = { ...user, ...body }
    userMap.set(id, updatedUser)
    
    // Invalidate cache
    invalidateCacheIfNeeded(['users_all', 'json_users_all'])
    return updatedUser
  })
  
  .delete('/users/:id', ({ params }) => {
    const id = +params.id
    if (!userMap.has(id)) {
      throw new Error('User not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually delete the user
      return getFakeDeleteResponse()
    }
    
    // Actually delete the user and clean up related data
    userMap.delete(id)
    postsByUser.delete(id)
    albumsByUser.delete(id)
    todosByUser.delete(id)
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'users_all', 'json_users_all',
      `json_posts_by_user:${id}`,
      `json_albums_by_user:${id}`,
      `json_todos_by_user:${id}`
    ])
    return {}
  })

  // Posts endpoints - optimized
.get('/posts', ({ query }) => {
    if (query.userId) {
      const userId = +query.userId
      return cachedJSONString(`json_posts_by_user:${userId}`, () => postsByUser.get(userId) || [])
    }
    return cachedJSONString('json_posts_all', getAllPosts)
  })
  
  .get('/posts/:id', ({ params }) => {
    const id = +params.id
    const post = postMap.get(id)
    if (!post) {
      throw new Error('Post not found')
    }
    return post
  })
  
.get('/posts/:id/comments', ({ params }) => {
    const id = +params.id
    return cachedJSONString(`json_comments_by_post:${id}`, () => commentsByPost.get(id) || [])
  })
  
  .post('/posts', ({ body }) => {
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually create the post
      return getFakeCreateResponse(body, 'post')
    }
    
    const id = getNextId(postMap)
    const newPost = { id, ...body } as Post
    postMap.set(id, newPost)
    
    // Update indexes
    const userPosts = postsByUser.get(newPost.userId)
    if (userPosts) {
      userPosts.push(newPost)
    }
    commentsByPost.set(id, [])
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'posts_all', 'json_posts_all',
      `json_posts_by_user:${newPost.userId}`
    ])
    return newPost
  })
  
.put('/posts/:id', ({ params, body }) => {
    const id = +params.id
    const existing = postMap.get(id)
    if (!existing) {
      throw new Error('Post not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually update the post
      return getFakeUpdateResponse({ id }, body)
    }
    
    const prevUserId = existing.userId
    const updatedPost = { id, ...body } as Post
    postMap.set(id, updatedPost)
    
    // Update user index
    const userPostsPrev = postsByUser.get(prevUserId)
    if (userPostsPrev) {
      const index = userPostsPrev.findIndex(p => p.id === id)
      if (index !== -1) {
        userPostsPrev[index] = updatedPost
      }
    }
    if (updatedPost.userId !== prevUserId) {
      const newUserPosts = postsByUser.get(updatedPost.userId)
      if (newUserPosts) newUserPosts.push(updatedPost)
    }
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'posts_all', 'json_posts_all',
      `json_posts_by_user:${prevUserId}`,
      `json_posts_by_user:${updatedPost.userId}`
    ])
    return updatedPost
  })
  
  .patch('/posts/:id', ({ params, body }) => {
    const id = +params.id
    const post = postMap.get(id)
    if (!post) {
      throw new Error('Post not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually update the post
      return getFakeUpdateResponse(post, body)
    }
    
    const updatedPost = { ...post, ...body }
    postMap.set(id, updatedPost)
    
    // Update user index
    const userPosts = postsByUser.get(post.userId)
    if (userPosts) {
      const index = userPosts.findIndex(p => p.id === id)
      if (index !== -1) {
        userPosts[index] = updatedPost
      }
    }
    if (updatedPost.userId !== post.userId) {
      const newUserPosts = postsByUser.get(updatedPost.userId)
      if (newUserPosts) newUserPosts.push(updatedPost)
    }
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'posts_all', 'json_posts_all',
      `json_posts_by_user:${post.userId}`,
      `json_posts_by_user:${updatedPost.userId}`
    ])
    return updatedPost
  })
  
  .delete('/posts/:id', ({ params }) => {
    const id = +params.id
    const post = postMap.get(id)
    if (!post) {
      throw new Error('Post not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually delete the post
      return getFakeDeleteResponse()
    }
    
    // Actually delete the post and clean up indexes
    postMap.delete(id)
    
    const userPosts = postsByUser.get(post.userId)
    if (userPosts) {
      const index = userPosts.findIndex(p => p.id === id)
      if (index !== -1) {
        userPosts.splice(index, 1)
      }
    }
    commentsByPost.delete(id)
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'posts_all', 'json_posts_all',
      `json_posts_by_user:${post.userId}`,
      `json_comments_by_post:${id}`
    ])
    return {}
  })

  // Comments endpoints - optimized
.get('/comments', ({ query }) => {
    if (query.postId) {
      const postId = +query.postId
      return cachedJSONString(`json_comments_by_post:${postId}`, () => commentsByPost.get(postId) || [])
    }
    return cachedJSONString('json_comments_all', getAllComments)
  })
  
  .get('/comments/:id', ({ params }) => {
    const id = +params.id
    const comment = commentMap.get(id)
    if (!comment) {
      throw new Error('Comment not found')
    }
    return comment
  })
  
  .post('/comments', ({ body }) => {
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually create the comment
      return getFakeCreateResponse(body, 'comment')
    }
    
    const id = getNextId(commentMap)
    const newComment = { id, ...body } as Comment
    commentMap.set(id, newComment)
    
    // Update post index
    const postComments = commentsByPost.get(newComment.postId)
    if (postComments) {
      postComments.push(newComment)
    }
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'comments_all', 'json_comments_all',
      `json_comments_by_post:${newComment.postId}`
    ])
    return newComment
  })
  
  .put('/comments/:id', ({ params, body }) => {
    const id = +params.id
    const existingComment = commentMap.get(id)
    if (!existingComment) {
      throw new Error('Comment not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually update the comment
      return getFakeUpdateResponse({ id }, body)
    }
    
    const updatedComment = { id, ...body } as Comment
    commentMap.set(id, updatedComment)
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'comments_all', 'json_comments_all',
      `json_comments_by_post:${updatedComment.postId}`
    ])
    return updatedComment
  })
  
  .patch('/comments/:id', ({ params, body }) => {
    const id = +params.id
    const comment = commentMap.get(id)
    if (!comment) {
      throw new Error('Comment not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually update the comment
      return getFakeUpdateResponse(comment, body)
    }
    
    const updatedComment = { ...comment, ...body }
    commentMap.set(id, updatedComment)
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'comments_all', 'json_comments_all',
      `json_comments_by_post:${updatedComment.postId}`
    ])
    return updatedComment
  })
  
  .delete('/comments/:id', ({ params }) => {
    const id = +params.id
    const comment = commentMap.get(id)
    if (!comment) {
      throw new Error('Comment not found')
    }
    
    if (!ENABLE_UPDATES) {
      // Fake response - don't actually delete the comment
      return getFakeDeleteResponse()
    }
    
    // Actually delete the comment and update post index
    commentMap.delete(id)
    
    const postComments = commentsByPost.get(comment.postId)
    if (postComments) {
      const index = postComments.findIndex(c => c.id === id)
      if (index !== -1) {
        postComments.splice(index, 1)
      }
    }
    
    // Invalidate cache
    invalidateCacheIfNeeded([
      'comments_all', 'json_comments_all',
      `json_comments_by_post:${comment.postId}`
    ])
    return {}
  })

  // Albums endpoints - optimized (similar pattern)
.get('/albums', ({ query }) => {
    if (query.userId) {
      const userId = +query.userId
      return cachedJSONString(`json_albums_by_user:${userId}`, () => albumsByUser.get(userId) || [])
    }
    return cachedJSONString('json_albums_all', getAllAlbums)
  })
  
  .get('/albums/:id', ({ params }) => {
    const id = +params.id
    const album = albumMap.get(id)
    if (!album) {
      throw new Error('Album not found')
    }
    return album
  })
  
.get('/albums/:id/photos', ({ params }) => {
    const id = +params.id
    return cachedJSONString(`json_photos_by_album:${id}`, () => photosByAlbum.get(id) || [])
  })

  .post('/albums', ({ body }) => {
    if (!ENABLE_UPDATES) {
      return getFakeCreateResponse(body, 'album')
    }
    
    const id = getNextId(albumMap)
    const newAlbum = { id, ...body } as Album
    albumMap.set(id, newAlbum)
    
    const userAlbums = albumsByUser.get(newAlbum.userId)
    if (userAlbums) {
      userAlbums.push(newAlbum)
    }
    photosByAlbum.set(id, [])
    
    invalidateCacheIfNeeded([
      'albums_all', 'json_albums_all',
      `json_albums_by_user:${newAlbum.userId}`
    ])
    return newAlbum
  })

  .put('/albums/:id', ({ params, body }) => {
    const id = +params.id
    const existing = albumMap.get(id)
    if (!existing) {
      throw new Error('Album not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeUpdateResponse({ id }, body)
    }
    
    const updatedAlbum = { id, ...body } as Album
    albumMap.set(id, updatedAlbum)
    
    invalidateCacheIfNeeded([
      'albums_all', 'json_albums_all',
      `json_albums_by_user:${updatedAlbum.userId}`
    ])
    return updatedAlbum
  })

  .patch('/albums/:id', ({ params, body }) => {
    const id = +params.id
    const album = albumMap.get(id)
    if (!album) {
      throw new Error('Album not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeUpdateResponse(album, body)
    }
    
    const updatedAlbum = { ...album, ...body }
    albumMap.set(id, updatedAlbum)
    
    invalidateCacheIfNeeded([
      'albums_all', 'json_albums_all',
      `json_albums_by_user:${updatedAlbum.userId}`
    ])
    return updatedAlbum
  })

  .delete('/albums/:id', ({ params }) => {
    const id = +params.id
    const album = albumMap.get(id)
    if (!album) {
      throw new Error('Album not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeDeleteResponse()
    }
    
    albumMap.delete(id)
    photosByAlbum.delete(id)
    
    const userAlbums = albumsByUser.get(album.userId)
    if (userAlbums) {
      const index = userAlbums.findIndex(a => a.id === id)
      if (index !== -1) {
        userAlbums.splice(index, 1)
      }
    }
    
    invalidateCacheIfNeeded([
      'albums_all', 'json_albums_all',
      `json_albums_by_user:${album.userId}`,
      `json_photos_by_album:${id}`
    ])
    return {}
  })
  
  // Photos endpoints - optimized
.get('/photos', ({ query }) => {
    if (query.albumId) {
      const albumId = +query.albumId
      return cachedJSONString(`json_photos_by_album:${albumId}`, () => photosByAlbum.get(albumId) || [])
    }
    return cachedJSONString('json_photos_all', getAllPhotos)
  })
  
  .get('/photos/:id', ({ params }) => {
    const id = +params.id
    const photo = photoMap.get(id)
    if (!photo) {
      throw new Error('Photo not found')
    }
    return photo
  })

  .post('/photos', ({ body }) => {
    if (!ENABLE_UPDATES) {
      return getFakeCreateResponse(body, 'photo')
    }
    
    const id = getNextId(photoMap)
    const newPhoto = { id, ...body } as Photo
    photoMap.set(id, newPhoto)
    
    const albumPhotos = photosByAlbum.get(newPhoto.albumId)
    if (albumPhotos) {
      albumPhotos.push(newPhoto)
    }
    
    invalidateCacheIfNeeded([
      'photos_all', 'json_photos_all',
      `json_photos_by_album:${newPhoto.albumId}`
    ])
    return newPhoto
  })

  .put('/photos/:id', ({ params, body }) => {
    const id = +params.id
    const existing = photoMap.get(id)
    if (!existing) {
      throw new Error('Photo not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeUpdateResponse({ id }, body)
    }
    
    const updatedPhoto = { id, ...body } as Photo
    photoMap.set(id, updatedPhoto)
    
    invalidateCacheIfNeeded([
      'photos_all', 'json_photos_all',
      `json_photos_by_album:${updatedPhoto.albumId}`
    ])
    return updatedPhoto
  })

  .patch('/photos/:id', ({ params, body }) => {
    const id = +params.id
    const photo = photoMap.get(id)
    if (!photo) {
      throw new Error('Photo not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeUpdateResponse(photo, body)
    }
    
    const updatedPhoto = { ...photo, ...body }
    photoMap.set(id, updatedPhoto)
    
    invalidateCacheIfNeeded([
      'photos_all', 'json_photos_all',
      `json_photos_by_album:${updatedPhoto.albumId}`
    ])
    return updatedPhoto
  })

  .delete('/photos/:id', ({ params }) => {
    const id = +params.id
    const photo = photoMap.get(id)
    if (!photo) {
      throw new Error('Photo not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeDeleteResponse()
    }
    
    photoMap.delete(id)
    
    const albumPhotos = photosByAlbum.get(photo.albumId)
    if (albumPhotos) {
      const index = albumPhotos.findIndex(p => p.id === id)
      if (index !== -1) {
        albumPhotos.splice(index, 1)
      }
    }
    
    invalidateCacheIfNeeded([
      'photos_all', 'json_photos_all',
      `json_photos_by_album:${photo.albumId}`
    ])
    return {}
  })
  
  // Todos endpoints - optimized
.get('/todos', ({ query }) => {
    if (query.userId) {
      const userId = +query.userId
      return cachedJSONString(`json_todos_by_user:${userId}`, () => todosByUser.get(userId) || [])
    }
    return cachedJSONString('json_todos_all', getAllTodos)
  })
  
  .get('/todos/:id', ({ params }) => {
    const id = +params.id
    const todo = todoMap.get(id)
    if (!todo) {
      throw new Error('Todo not found')
    }
    return todo
  })

  .post('/todos', ({ body }) => {
    if (!ENABLE_UPDATES) {
      return getFakeCreateResponse(body, 'todo')
    }
    
    const id = getNextId(todoMap)
    const newTodo = { id, ...body } as Todo
    todoMap.set(id, newTodo)
    
    const userTodos = todosByUser.get(newTodo.userId)
    if (userTodos) {
      userTodos.push(newTodo)
    }
    
    invalidateCacheIfNeeded([
      'todos_all', 'json_todos_all',
      `json_todos_by_user:${newTodo.userId}`
    ])
    return newTodo
  })

  .put('/todos/:id', ({ params, body }) => {
    const id = +params.id
    const existing = todoMap.get(id)
    if (!existing) {
      throw new Error('Todo not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeUpdateResponse({ id }, body)
    }
    
    const updatedTodo = { id, ...body } as Todo
    todoMap.set(id, updatedTodo)
    
    invalidateCacheIfNeeded([
      'todos_all', 'json_todos_all',
      `json_todos_by_user:${updatedTodo.userId}`
    ])
    return updatedTodo
  })

  .patch('/todos/:id', ({ params, body }) => {
    const id = +params.id
    const todo = todoMap.get(id)
    if (!todo) {
      throw new Error('Todo not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeUpdateResponse(todo, body)
    }
    
    const updatedTodo = { ...todo, ...body }
    todoMap.set(id, updatedTodo)
    
    invalidateCacheIfNeeded([
      'todos_all', 'json_todos_all',
      `json_todos_by_user:${updatedTodo.userId}`
    ])
    return updatedTodo
  })

  .delete('/todos/:id', ({ params }) => {
    const id = +params.id
    const todo = todoMap.get(id)
    if (!todo) {
      throw new Error('Todo not found')
    }
    
    if (!ENABLE_UPDATES) {
      return getFakeDeleteResponse()
    }
    
    todoMap.delete(id)
    
    const userTodos = todosByUser.get(todo.userId)
    if (userTodos) {
      const index = userTodos.findIndex(t => t.id === id)
      if (index !== -1) {
        userTodos.splice(index, 1)
      }
    }
    
    invalidateCacheIfNeeded([
      'todos_all', 'json_todos_all',
      `json_todos_by_user:${todo.userId}`
    ])
    return {}
  })

  // Reset endpoint - only available when updates are enabled
  .post('/reset', () => {
    if (!ENABLE_UPDATES) {
      return {
        error: 'Reset functionality is disabled. Set ENABLE_UPDATES=1 to enable.',
        status: 'disabled'
      }
    }
    
    // Clear all caches first
    if (ENABLE_CACHE) {
      responseCache?.clear()
      stringCache?.clear()
    }
    
    // Reinitialize all data structures
    initializeDataStructures()
    
    return {
      message: 'All data has been reset to initial state',
      status: 'success',
      timestamp: new Date().toISOString()
    }
  })
  
  // Error handling
  .onError(({ error }) => ({
    error: error.message || 'Internal Server Error',
    status: 'error'
  }))

  .listen(3000)

console.log(`🚀 OPTIMIZED JSONPlaceholder is running at http://localhost:3000`)
