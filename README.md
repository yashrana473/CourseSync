# CourseSync

CourseSync is a full-stack learning productivity platform that converts YouTube playlists into structured, trackable courses.

It combines a **React web application**, **Node.js/Express REST API**, **MongoDB database**, and **Chrome extension** to let users import YouTube playlists, organize them as courses, and track their learning progress.

The Chrome extension makes it possible to import playlists directly while browsing YouTube, while the web dashboard provides a dedicated interface for managing playlists and tracking individual videos.

## 🚀 Features

* 🔐 User authentication using access and refresh tokens
* 🍪 Secure authentication using HTTP-only cookies
* 📚 Import YouTube playlists directly from the Chrome extension
* 🧩 Chrome Extension Manifest V3 integration
* 📊 Personal dashboard for managing tracked playlists
* 🎥 Detailed playlist view with thumbnails, titles, and video durations
* ✅ Mark individual videos as watched/unwatched
* 📈 Persist video progress in MongoDB
* ⏱️ Calculate and display total playlist duration
* 🗑️ Delete tracked playlists
* 🔒 User-specific playlist access and authorization
* ⚡ Optimistic UI updates for watch-status changes
* 🔗 REST API shared between the frontend and browser extension

## 🛠️ Tech Stack

### Frontend

* React
* Vite
* React Router
* Tailwind CSS
* Axios

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* bcrypt
* Axios
* dotenv
* Cookie Parser
* CORS

### Browser Extension

* JavaScript
* HTML
* CSS
* Chrome Extension Manifest V3

### External Services

* YouTube Data API
* MongoDB Atlas

## 📁 Project Structure

```text
CourseSync/
│
├── backend/
│   └── src/
│       ├── controllers/
│       ├── db/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       ├── utils/
│       ├── app.js
│       └── index.js
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── Layout.jsx
│       └── main.jsx
│
└── extension/
    ├── background.js
    ├── popup.html
    ├── popup.js
    ├── style.css
    ├── manifest.json
    └── icon.png
```

## ⚙️ Installation

### Prerequisites

Make sure you have the following installed:

* [Node.js](https://nodejs.org/)
* npm
* MongoDB / MongoDB Atlas account
* Google Chrome
* Git
* A YouTube Data API key

### 1. Clone the Repository

```bash
git clone https://github.com/yashrana473/CourseSync.git
cd CourseSync
```

---

## 🖥️ Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory.

### Environment Variables

```env
PORT=8000

CORS_ORIGIN=*

MONGODB_URI=mongodb://username:password@your-mongodb-host:27017/tracktube

ACCESS_TOKEN_SECRET="your_access_token_secret"
ACCESS_TOKEN_EXPIRY=30m

REFRESH_TOKEN_SECRET="your_refresh_token_secret"
REFRESH_TOKEN_EXPIRY=10d

YOUTUBE_API_KEY="your_youtube_api_key"
```

### Environment Variable Description

| Variable               | Description                                                 |
| ---------------------- | ----------------------------------------------------------- |
| `PORT`                 | Port on which the Express server runs                       |
| `CORS_ORIGIN`          | Allowed frontend origin                                     |
| `MONGODB_URI`          | MongoDB connection string                                   |
| `ACCESS_TOKEN_SECRET`  | Secret used to sign access tokens                           |
| `ACCESS_TOKEN_EXPIRY`  | Access token expiration time                                |
| `REFRESH_TOKEN_SECRET` | Secret used to sign refresh tokens                          |
| `REFRESH_TOKEN_EXPIRY` | Refresh token expiration time                               |
| `YOUTUBE_API_KEY`      | API key used to retrieve YouTube playlist/video information |

> **Important:** Never commit your real `.env` file or API keys to GitHub. Add `.env` to `.gitignore`.

Start the backend development server:

```bash
npm run dev
```

The backend will run on:

```text
http://localhost:8000
```

---

## 🎨 Frontend Setup

Open a new terminal and navigate to the frontend:

```bash
cd frontend
npm install
```

Start the React development server:

```bash
npm run dev
```

Vite will provide a local development URL, typically:

```text
http://localhost:5173
```

The frontend communicates with the Express backend through REST API requests using Axios.

---

## 🧩 Chrome Extension Setup

CourseSync also includes a Chrome extension that allows users to interact with the application directly from YouTube.

### 1. Start the Backend

Make sure the backend is running:

```bash
cd backend
npm run dev
```

### 2. Open Chrome Extensions

Open Chrome and navigate to:

```text
chrome://extensions
```

Enable:

```text
Developer mode
```

### 3. Load the Extension

Click:

```text
Load unpacked
```

and select:

```text
CourseSync/extension
```

### 4. Use the Extension

1. Open YouTube.
2. Navigate to a playlist.
3. Open the CourseSync extension.
4. Log in to your CourseSync account.
5. Import the current playlist.
6. Open the CourseSync dashboard.
7. View the imported playlist.
8. Track videos as watched.

---

## 🔄 Application Workflow

The overall application flow is:

```text
                 YouTube
                    │
                    ▼
           Chrome Extension
                    │
                    │ API Request
                    ▼
          Express REST API
                    │
            Authentication
                    │
                    ▼
                MongoDB
                    │
                    │
                    ▼
            React Dashboard
                    │
                    ▼
          Track Learning Progress
```

### Playlist Import Flow

```text
YouTube Playlist
       ↓
Chrome Extension detects playlist
       ↓
Extension sends playlist information
       ↓
Backend authenticates user
       ↓
YouTube API retrieves playlist data
       ↓
Playlist stored in MongoDB
       ↓
Playlist appears in Dashboard
```

### Video Progress Flow

```text
User clicks "Mark Watched"
          ↓
Frontend updates UI
          ↓
PUT request sent to backend
          ↓
Authentication middleware
          ↓
Verify playlist ownership
          ↓
Update video status in MongoDB
          ↓
Return updated status
```

---

## 🔐 Authentication

CourseSync uses token-based authentication with separate access and refresh tokens.

### Access Token

The access token is used for authenticated API requests and has a relatively short lifetime.

```env
ACCESS_TOKEN_EXPIRY=30m
```

### Refresh Token

The refresh token is used to maintain the user's authenticated session without requiring frequent logins.

```env
REFRESH_TOKEN_EXPIRY=10d
```

The application uses HTTP-only cookies for authentication, preventing client-side JavaScript from directly accessing the authentication cookies.

Authentication middleware protects private routes and attaches the authenticated user to the request.

---

## 🔒 Authorization

CourseSync doesn't only verify that a user is logged in.

For playlist operations, the backend also verifies that the requested playlist belongs to the authenticated user.

For example:

```text
Authenticated User
        +
Playlist ID
        ↓
Check Playlist Ownership
        ↓
Allow / Reject Operation
```

This prevents users from accessing, modifying, or deleting playlists belonging to other accounts.

---

## 📌 API Overview

### Authentication

```text
POST /api/v1/users/register
POST /api/v1/users/login
POST /api/v1/users/logout
POST /api/v1/users/refresh-token
```

### Playlist Operations

```text
GET    /api/v1/playlists
GET    /api/v1/playlists/:playlistId
GET    /api/v1/playlists/check
POST   /api/v1/playlists/import
PUT    /api/v1/playlists/:playlistId/videos/:videoId
DELETE /api/v1/playlists/:playlistId
```

These endpoints are consumed by both the React application and, where required, the Chrome extension.

---

## 🧠 Key Engineering Concepts

### REST API Architecture

The backend follows a controller-route-model architecture:

```text
Request
   ↓
Route
   ↓
Middleware
   ↓
Controller
   ↓
Mongoose Model
   ↓
MongoDB
   ↓
Response
```

This keeps routing, authentication, business logic, and database operations separated.

### Persistent Progress

Video watch status is stored in MongoDB rather than only in frontend state.

Therefore, a user's progress remains available after:

* Refreshing the page
* Closing the browser
* Logging out
* Returning to the application later

### Optimistic UI

When a user marks a video as watched, the frontend immediately reflects the change while the backend request is processed.

This provides a faster and more responsive user experience.

### Chrome Extension Communication

The extension uses Chrome's runtime messaging system to communicate between the popup and background service worker.

```text
Popup
  ↓
Chrome Runtime Message
  ↓
Background Service Worker
  ↓
CourseSync Backend
  ↓
Response
  ↓
Popup
```

---

## 🔮 Future Improvements

* [ ] Course progress percentage
* [ ] Continue watching functionality
* [ ] Learning statistics
* [ ] Course categories and filtering
* [ ] Search and sort playlists
* [ ] Progress visualization
* [ ] Production deployment
* [ ] Chrome Web Store release

---

## 🔒 Security Notes

Before running the project, make sure that sensitive credentials are kept in environment variables.

Never commit:

```text
.env
```

or real values for:

```text
MONGODB_URI
ACCESS_TOKEN_SECRET
REFRESH_TOKEN_SECRET
YOUTUBE_API_KEY
```

A safe `.gitignore` should contain:

```gitignore
.env
node_modules/
dist/
```

---

## 👨‍💻 Author

**Yash Rana**

GitHub:
https://github.com/yashrana473/CourseSync
