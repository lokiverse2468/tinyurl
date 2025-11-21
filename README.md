# TinyLink - URL Shortener

A modern URL shortener application with separate frontend (Next.js) and backend (Express) servers.

## Architecture

- **Frontend**: Next.js on port 3000
- **Backend**: Express.js on port 4000
- **Database**: PostgreSQL (Neon)

## Features

- Create short links with optional custom codes
- View click statistics for each link
- Delete links
- Search and filter links
- Responsive design
- Clean, modern UI

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL (Neon)
- **Validation**: Zod

## Project Structure

```
Bitly/
├── app/                    # Next.js frontend (port 3000)
│   ├── page.tsx           # Dashboard
│   ├── code/[code]/page.tsx # Stats page
│   ├── components/        # React components
│   └── actions.ts         # Server actions
│
├── backend/                # Express backend (port 4000)
│   ├── server.js          # Express server
│   └── lib/
│       ├── db.js          # Database functions
│       └── validation.js  # Validation utilities
│
└── [config files]
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (Neon recommended)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Bitly
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

4. Run both servers:
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:4000
- Frontend server on http://localhost:3000

Or run them separately:
```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

5. Open http://localhost:3000 in your browser

## API Endpoints (Backend - Port 4000)

- `GET /api/links` - List all links
- `POST /api/links` - Create a new link
- `GET /api/links/:code` - Get link statistics
- `DELETE /api/links/:code` - Delete a link
- `GET /:code` - Redirect to original URL (302)
- `GET /healthz` - Health check endpoint

## Routes (Frontend - Port 3000)

- `/` - Dashboard (list, add, delete links)
- `/code/:code` - Statistics page for a specific link
- `/:code` - Redirect to original URL (302) - proxied to backend

## Database Schema

```sql
CREATE TABLE links (
  code VARCHAR(8) PRIMARY KEY,
  target_url TEXT NOT NULL,
  total_clicks INTEGER DEFAULT 0,
  last_clicked TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `NEXT_PUBLIC_API_URL` - Backend API URL (default: http://localhost:4000)
- `NEXT_PUBLIC_BASE_URL` - Frontend URL (default: http://localhost:3000)

## Deployment

### Backend Deployment

Deploy the Express server to:
- Railway
- Render
- Heroku
- Any Node.js hosting

Set `DATABASE_URL` environment variable.

### Frontend Deployment

Deploy Next.js to:
- Vercel (recommended)
- Netlify
- Any static hosting

Set environment variables:
- `NEXT_PUBLIC_API_URL` - Your backend URL
- `NEXT_PUBLIC_BASE_URL` - Your frontend URL

## Code Validation

- Custom codes must be 6-8 alphanumeric characters: `[A-Za-z0-9]{6,8}`
- URLs are validated before saving
- Duplicate codes return 409 status

## License

MIT
