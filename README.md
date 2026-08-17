# DevBlog — Full-Stack Blog Platform with Comments

A complete, production-grade local blogging platform built from scratch. It allows developers to register accounts, publish tech articles with custom Markdown formatting, toggle drafts, receive post likes, engage in threaded nested comments/replies, and perform global content moderation through a secure Admin Dashboard.

The entire application runs **locally** on your computer. It uses a local MongoDB database and standard custom Node/Express APIs.

---

## 🛠 Tech Stack

### Frontend
- **React (v18+)** & **Vite**: Rapid, lightweight React scaffolding.
- **Tailwind CSS**: Modern CSS design system featuring curated responsive layouts and custom glassmorphism.
- **React Router (v6)**: Custom route layout templates and Protected/Admin routing guards.
- **Lucide React**: Clean developer iconography.

### Backend
- **Node.js** & **Express.js**: Modular controller-based REST APIs.
- **MongoDB** & **Mongoose**: Local database schemas, textual search indexes, and compound unique keys.
- **JSON Web Tokens (JWT)**: Stateless private sessions.
- **bcryptjs**: Secure, local password hashing before saving.

---

## 📂 Project Structure

```
blog-platform/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/         # Reusable layouts (Navbar, Footer, Modal, Editor)
│   │   ├── context/            # Global Auth & Toast notifications states
│   │   ├── pages/              # Routing views (Home, Profile, PostDetails, Admin)
│   │   ├── services/           # API clients
│   │   ├── App.jsx             # Router layout registrations
│   │   └── main.jsx            # Entry point
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                     # Express Backend
│   ├── config/                 # DB connectors
│   ├── controllers/            # Controller logics (auth, posts, comments, admin)
│   ├── middleware/             # Auth validations and error handlers
│   ├── models/                 # Database schemas (User, Post, Comment, Like)
│   ├── routes/                 # REST Router registries
│   ├── seed/                   # Database seed script
│   ├── server.js               # Entry point
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

---

## ⚙️ Prerequisites

Make sure you have the following installed on your system:
1. **Node.js** (v18 or higher recommended)
2. **npm** (bundled with Node)
3. **MongoDB Community Edition** running locally on default port `27017`

To verify MongoDB is running locally:
```bash
mongosh --eval "db.adminCommand('ping')"
# or check service status:
brew services list
```

---

## 🚀 Installation & Local Setup

### 1. Configure Environment Variables
Copy `.env.example` to the `server/` directory and rename it to `.env`:
```bash
cp .env.example server/.env
```
The defaults in `.env` are configured to run out-of-the-box:
```ini
PORT=5005
MONGODB_URI=mongodb://127.0.0.1:27017/blog_platform
JWT_SECRET=change_this_secret_key_12345
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@123
```

### 2. Set Up the Backend
Navigate to the `server` directory, install packages, and seed the database:
```bash
cd server
npm install
npm run seed
```
> **Seed Account Details created:**
> - **Role:** Administrator (ADMIN)
> - **Email:** `admin@example.com`
> - **Password:** `Admin@123`
> *(Normal mock users: `vinay@example.com`, `alice@example.com`, etc. are created with password `User@123`)*

Start the backend API dev server:
```bash
npm run dev
```
The API server will listen on **`http://localhost:5005`**.

### 3. Set Up the Frontend
Open a new terminal window, navigate to the `client` directory, install packages, and boot the Vite server:
```bash
cd client
npm install
npm run dev
```
The React frontend will boot on **`http://localhost:5173`**.

---

## 📡 REST API Documentation

### Authentication
- `POST /api/auth/register` - Create user (default role USER).
- `POST /api/auth/login` - Verify credentials and issue JWT.
- `POST /api/auth/logout` - Discard session headers.
- `GET  /api/auth/me` - Fetch details of the logged-in user.

### Users
- `GET /api/users/:id` - Fetch user profile along with published posts and comments count.
- `PUT /api/users/:id` - Edit display name, username, bio, and avatar link (Owner only).
- `GET /api/users/:id/posts` - Fetch list of published posts by this author.

### Blog Posts
- `GET    /api/posts` - Search, filter (by category or tags), sort (newest/oldest/popular), and paginate published posts.
- `GET    /api/posts/:slug` - Fetch post details. Accepts either a slug or MongoDB ObjectId.
- `POST   /api/posts` - Write new post (DRAFT/PUBLISHED).
- `PUT    /api/posts/:id` - Edit post title, content, tags, category, cover, or status (Owner or ADMIN).
- `DELETE /api/posts/:id` - Delete post, cascading deletion to comments and likes (Owner or ADMIN).
- `POST   /api/posts/:id/publish` - Change draft status to PUBLISHED immediately.
- `POST   /api/posts/:id/view` - Increment post views (guarded against re-render counters).

### Engagement (Likes & Comments)
- `POST   /api/posts/:id/like` - Like a post (Private, enforces single like).
- `DELETE /api/posts/:id/like` - Unlike a post (Private).
- `GET    /api/posts/:id/likes` - Get likes count and current user like status.
- `GET    /api/posts/:postId/comments` - Retrieve sorted comment list.
- `POST   /api/posts/:postId/comments` - Add a comment (supports optional `parentId` for nested replies).
- `PUT    /api/comments/:id` - Edit comment content (Comment owner only).
- `DELETE /api/comments/:id` - Moderate/delete comment and nested replies (Comment owner or ADMIN).

### Administration
- `GET    /api/admin/stats` - Access total users, posts, published/draft articles, comments, and views.
- `GET    /api/admin/users` - Search and list registered users.
- `DELETE /api/admin/users/:id` - Moderate/delete user, cascading all their posts/comments (ADMIN only, cannot delete self).
- `GET    /api/admin/posts` - List all posts for global review (ADMIN only).
- `DELETE /api/admin/posts/:id` - Delete inappropriate posts (ADMIN only).
- `GET    /api/admin/comments` - List system comments for moderation (ADMIN only).
- `DELETE /api/admin/comments/:id` - Delete inappropriate comments (ADMIN only).

---

## 🔒 Security Best Practices Implemented
1. **Password Encryption**: plain text passwords are never stored; they are hashed using bcrypt (10 rounds).
2. **Backend Validation**: routes enforce token validation and verify database ownership matches `req.user.id` or `role === 'ADMIN'`.
3. **Prevention of Duplicate Likes**: compound indexes `Like.index({ post: 1, user: 1 }, { unique: true })` prevent duplicate like records.
4. **Environment Variables**: all connection keys, system passwords, and secrets are configured dynamically.
