# Subscription Platform

A full-stack subscription platform built with Node.js, Express, TypeScript, React, and MongoDB.

## Tech Stack

### Backend

- **Node.js**: v22
- **Runtime**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod

### Frontend

- **React**: 18.2.0
- **Language**: TypeScript
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios
- **Build Tool**: Create React App

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js**: v22.x
- **npm**: (comes with Node.js)
- **MongoDB**: Running locally or MongoDB Atlas connection string

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/      # Authentication & validation middleware
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── types/           # TypeScript type definitions
│   │   ├── utils/           # Utility functions
│   │   ├── validators/      # Request validators
│   │   └── server.ts        # Entry point
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/      # Reusable React components
    │   ├── context/         # React Context providers
    │   ├── pages/           # Page components
    │   ├── types/           # TypeScript type definitions
    │   ├── utils/           # Utility functions
    │   ├── App.tsx
    │   └── index.tsx
    ├── package.json
    └── tsconfig.json
```

## Installation

### Step 1: Clone the Repository

```bash
git clone <repository-url>

```

### Step 2: Install Backend Dependencies

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

### Step 3: Install Frontend Dependencies

Navigate to the frontend directory and install dependencies:

```bash
cd ../frontend
npm install
```

## Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

```env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/subscription-platform
JWT_SECRET=jhvbqhghgbiquy3g7fyt34ygbvruyg8yqgyiugvbyugyiuvrbiuyghbiug
```

**Note**:

- Replace `your-secret-key-here` with a strong, random secret key for JWT token signing
- If using MongoDB Atlas, replace the `MONGODB_URI` with your Atlas connection string
- The default port is 5000, but you can change it if needed

### Frontend Environment Variables (Optional)

If your backend API runs on a different URL, create a `.env` file in the `frontend/` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Running the Application

### Option 1: Run Backend and Frontend Separately (Recommended for Development)

#### Start the Backend Server

1. Open a terminal window
2. Navigate to the backend directory:

```bash
cd backend
```

3. Start the development server:

```bash
npm run dev
```

The backend server will start on `http://localhost:5000` (or the port specified in your `.env` file).

You should see:

```
MongoDB connected
Server running on port 5000
```

#### Start the Frontend Server

1. Open a **new** terminal window
2. Navigate to the frontend directory:

```bash
cd frontend
```

3. Start the React development server:

```bash
npm start
```

The frontend will automatically open in your browser at `http://localhost:3000`.

### Option 2: Production Build

#### Build and Run Backend

1. Build the TypeScript code:

```bash
cd backend
npm run build
```

2. Start the production server:

```bash
npm start
```

#### Build Frontend

1. Build the React application:

```bash
cd frontend
npm run build
```

2. The production build will be created in the `frontend/build/` directory. You can serve it using any static file server or deploy it to a hosting service.

## API Endpoints

The backend API is available at `http://localhost:5000/api` with the following routes:

- `/api/auth` - Authentication routes (login, register)
- `/api/users` - User management routes
- `/api/content` - Content management routes
- `/api/subscriptions` - Subscription management routes

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running on your system
- Check that the `MONGODB_URI` in your `.env` file is correct
- If using MongoDB Atlas, verify your IP address is whitelisted

### Port Already in Use

- If port 5000 is already in use, change the `PORT` in your backend `.env` file
- If port 3000 is already in use, React will prompt you to use a different port

### Node Version Issues

- Ensure you're using Node.js v22. You can check your version with:
  ```bash
  node --version
  ```
- If you need to switch Node versions, consider using `nvm` (Node Version Manager)

## Development Scripts

### Backend Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server (requires build first)
- `npm run type-check` - Type check without building

### Frontend Scripts

- `npm start` - Start development server
- `npm run build` - Create production build
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App (irreversible)

## License

ISC
