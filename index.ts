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

// In-memory storage (will reset on server restart, just like JSONPlaceholder)
let currentUsers = [...users]
let currentPosts = [...posts]
let currentComments = [...comments]
let currentAlbums = [...albums]
let currentPhotos = [...photos]
let currentTodos = [...todos]

// Helper functions
function findById<T extends { id: number }>(array: T[], id: number): T | undefined {
  return array.find(item => item.id === id)
}

function filterBy<T>(array: T[], key: keyof T, value: any): T[] {
  return array.filter(item => item[key] === value)
}

function getNextId<T extends { id: number }>(array: T[]): number {
  return Math.max(...array.map(item => item.id), 0) + 1
}

const app = new Elysia()
  .use(cors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    headers: ['Content-Type']
  }))
  
  // Performance optimizations
  .onAfterHandle(({ set }) => {
    // Add custom headers and cache control
    set.headers['X-Powered-By'] = 'Bun'
    set.headers['Cache-Control'] = 'public, max-age=300' // 5 minutes
  })
  
  // Root endpoint with API info
  .get('/', () => ({
    message: '🚀 JSONPlaceholder - Powered by Bun + Elysia.js',
    version: '1.0.0',
    resources: {
      posts: `${currentPosts.length} posts`,
      comments: `${currentComments.length} comments`,
      albums: `${currentAlbums.length} albums`,
      photos: `${currentPhotos.length} photos`,
      todos: `${currentTodos.length} todos`,
      users: `${currentUsers.length} users`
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
  }))

  // Users endpoints
  .get('/users', () => currentUsers)
  .get('/users/:id', ({ params }) => {
    const user = findById(currentUsers, parseInt(params.id))
    if (!user) {
      throw new Error('User not found')
    }
    return user
  })
  .get('/users/:id/posts', ({ params }) => {
    return filterBy(currentPosts, 'userId', parseInt(params.id))
  })
  .get('/users/:id/albums', ({ params }) => {
    return filterBy(currentAlbums, 'userId', parseInt(params.id))
  })
  .get('/users/:id/todos', ({ params }) => {
    return filterBy(currentTodos, 'userId', parseInt(params.id))
  })
  .post('/users', ({ body }) => {
    const newUser = {
      id: getNextId(currentUsers),
      ...body
    } as User
    currentUsers.push(newUser)
    return newUser
  })
  .put('/users/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentUsers.findIndex(user => user.id === id)
    if (index === -1) {
      throw new Error('User not found')
    }
    currentUsers[index] = { id, ...body } as User
    return currentUsers[index]
  })
  .patch('/users/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentUsers.findIndex(user => user.id === id)
    if (index === -1) {
      throw new Error('User not found')
    }
    currentUsers[index] = { ...currentUsers[index], ...body }
    return currentUsers[index]
  })
  .delete('/users/:id', ({ params }) => {
    const id = parseInt(params.id)
    const index = currentUsers.findIndex(user => user.id === id)
    if (index === -1) {
      throw new Error('User not found')
    }
    currentUsers.splice(index, 1)
    return {}
  })

  // Posts endpoints
  .get('/posts', ({ query }) => {
    if (query.userId) {
      return filterBy(currentPosts, 'userId', parseInt(query.userId as string))
    }
    return currentPosts
  })
  .get('/posts/:id', ({ params }) => {
    const post = findById(currentPosts, parseInt(params.id))
    if (!post) {
      throw new Error('Post not found')
    }
    return post
  })
  .get('/posts/:id/comments', ({ params }) => {
    return filterBy(currentComments, 'postId', parseInt(params.id))
  })
  .post('/posts', ({ body }) => {
    const newPost = {
      id: getNextId(currentPosts),
      ...body
    } as Post
    currentPosts.push(newPost)
    return newPost
  })
  .put('/posts/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentPosts.findIndex(post => post.id === id)
    if (index === -1) {
      throw new Error('Post not found')
    }
    currentPosts[index] = { id, ...body } as Post
    return currentPosts[index]
  })
  .patch('/posts/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentPosts.findIndex(post => post.id === id)
    if (index === -1) {
      throw new Error('Post not found')
    }
    currentPosts[index] = { ...currentPosts[index], ...body }
    return currentPosts[index]
  })
  .delete('/posts/:id', ({ params }) => {
    const id = parseInt(params.id)
    const index = currentPosts.findIndex(post => post.id === id)
    if (index === -1) {
      throw new Error('Post not found')
    }
    currentPosts.splice(index, 1)
    return {}
  })

  // Comments endpoints
  .get('/comments', ({ query }) => {
    if (query.postId) {
      return filterBy(currentComments, 'postId', parseInt(query.postId as string))
    }
    return currentComments
  })
  .get('/comments/:id', ({ params }) => {
    const comment = findById(currentComments, parseInt(params.id))
    if (!comment) {
      throw new Error('Comment not found')
    }
    return comment
  })
  .post('/comments', ({ body }) => {
    const newComment = {
      id: getNextId(currentComments),
      ...body
    } as Comment
    currentComments.push(newComment)
    return newComment
  })
  .put('/comments/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentComments.findIndex(comment => comment.id === id)
    if (index === -1) {
      throw new Error('Comment not found')
    }
    currentComments[index] = { id, ...body } as Comment
    return currentComments[index]
  })
  .patch('/comments/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentComments.findIndex(comment => comment.id === id)
    if (index === -1) {
      throw new Error('Comment not found')
    }
    currentComments[index] = { ...currentComments[index], ...body }
    return currentComments[index]
  })
  .delete('/comments/:id', ({ params }) => {
    const id = parseInt(params.id)
    const index = currentComments.findIndex(comment => comment.id === id)
    if (index === -1) {
      throw new Error('Comment not found')
    }
    currentComments.splice(index, 1)
    return {}
  })

  // Albums endpoints
  .get('/albums', ({ query }) => {
    if (query.userId) {
      return filterBy(currentAlbums, 'userId', parseInt(query.userId as string))
    }
    return currentAlbums
  })
  .get('/albums/:id', ({ params }) => {
    const album = findById(currentAlbums, parseInt(params.id))
    if (!album) {
      throw new Error('Album not found')
    }
    return album
  })
  .get('/albums/:id/photos', ({ params }) => {
    return filterBy(currentPhotos, 'albumId', parseInt(params.id))
  })
  .post('/albums', ({ body }) => {
    const newAlbum = {
      id: getNextId(currentAlbums),
      ...body
    } as Album
    currentAlbums.push(newAlbum)
    return newAlbum
  })
  .put('/albums/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentAlbums.findIndex(album => album.id === id)
    if (index === -1) {
      throw new Error('Album not found')
    }
    currentAlbums[index] = { id, ...body } as Album
    return currentAlbums[index]
  })
  .patch('/albums/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentAlbums.findIndex(album => album.id === id)
    if (index === -1) {
      throw new Error('Album not found')
    }
    currentAlbums[index] = { ...currentAlbums[index], ...body }
    return currentAlbums[index]
  })
  .delete('/albums/:id', ({ params }) => {
    const id = parseInt(params.id)
    const index = currentAlbums.findIndex(album => album.id === id)
    if (index === -1) {
      throw new Error('Album not found')
    }
    currentAlbums.splice(index, 1)
    return {}
  })

  // Photos endpoints
  .get('/photos', ({ query }) => {
    if (query.albumId) {
      return filterBy(currentPhotos, 'albumId', parseInt(query.albumId as string))
    }
    return currentPhotos
  })
  .get('/photos/:id', ({ params }) => {
    const photo = findById(currentPhotos, parseInt(params.id))
    if (!photo) {
      throw new Error('Photo not found')
    }
    return photo
  })
  .post('/photos', ({ body }) => {
    const newPhoto = {
      id: getNextId(currentPhotos),
      ...body
    } as Photo
    currentPhotos.push(newPhoto)
    return newPhoto
  })
  .put('/photos/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentPhotos.findIndex(photo => photo.id === id)
    if (index === -1) {
      throw new Error('Photo not found')
    }
    currentPhotos[index] = { id, ...body } as Photo
    return currentPhotos[index]
  })
  .patch('/photos/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentPhotos.findIndex(photo => photo.id === id)
    if (index === -1) {
      throw new Error('Photo not found')
    }
    currentPhotos[index] = { ...currentPhotos[index], ...body }
    return currentPhotos[index]
  })
  .delete('/photos/:id', ({ params }) => {
    const id = parseInt(params.id)
    const index = currentPhotos.findIndex(photo => photo.id === id)
    if (index === -1) {
      throw new Error('Photo not found')
    }
    currentPhotos.splice(index, 1)
    return {}
  })

  // Todos endpoints
  .get('/todos', ({ query }) => {
    if (query.userId) {
      return filterBy(currentTodos, 'userId', parseInt(query.userId as string))
    }
    return currentTodos
  })
  .get('/todos/:id', ({ params }) => {
    const todo = findById(currentTodos, parseInt(params.id))
    if (!todo) {
      throw new Error('Todo not found')
    }
    return todo
  })
  .post('/todos', ({ body }) => {
    const newTodo = {
      id: getNextId(currentTodos),
      ...body
    } as Todo
    currentTodos.push(newTodo)
    return newTodo
  })
  .put('/todos/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentTodos.findIndex(todo => todo.id === id)
    if (index === -1) {
      throw new Error('Todo not found')
    }
    currentTodos[index] = { id, ...body } as Todo
    return currentTodos[index]
  })
  .patch('/todos/:id', ({ params, body }) => {
    const id = parseInt(params.id)
    const index = currentTodos.findIndex(todo => todo.id === id)
    if (index === -1) {
      throw new Error('Todo not found')
    }
    currentTodos[index] = { ...currentTodos[index], ...body }
    return currentTodos[index]
  })
  .delete('/todos/:id', ({ params }) => {
    const id = parseInt(params.id)
    const index = currentTodos.findIndex(todo => todo.id === id)
    if (index === -1) {
      throw new Error('Todo not found')
    }
    currentTodos.splice(index, 1)
    return {}
  })

  // Error handling
  .onError(({ error }) => {
    console.error('API Error:', error)
    return {
      error: error.message || 'Internal Server Error',
      status: 'error'
    }
  })

  .listen(3000)

console.log(
  `🚀 JSONPlaceholder is running at http://localhost:3000`
)
