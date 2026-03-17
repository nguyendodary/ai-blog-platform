# AI Blog Platform

Fullstack blog platform with React + Vite, Node/Express, PostgreSQL (Neon), Clerk authentication, Gemini AI, and Cloudinary.

## Project Structure

```
blog-app/
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── config/         # Database, Cloudinary config
│   │   ├── controllers/    # Business logic
│   │   ├── middleware/     # Auth middleware
│   │   ├── routes/         # API routes
│   │   ├── services/       # AI, Cloudinary services
│   │   └── utils/          # Utilities
│   ├── Dockerfile
│   └── package.json
├── frontend/               # React + Vite app
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom hooks
│   │   └── lib/            # API client
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml      # Docker orchestration
├── .env.example            # Environment template
└── .gitignore
```

---

## System Requirements

### Development Mode
- **Node.js** >= 18.x
- **npm** >= 9.x
- **PostgreSQL** database (Neon or self-hosted)

### Docker Mode
- **Docker** >= 20.x
- **Docker Compose** >= 2.x

---

## Required Services

Before running the application, you need to sign up for the following services:

### 1. Database - Neon PostgreSQL
1. Go to [neon.tech](https://neon.tech) and create a project
2. Copy the connection string (format: `postgresql://...neon...`)
3. Run the schema to create tables:
   ```bash
   psql <your-connection-string> -f backend/src/config/schema.sql
   ```

### 2. Clerk Authentication
1. Go to [clerk.com](https://clerk.com) and create an app
2. Enable Google OAuth in Clerk dashboard (optional)
3. Add `email` to JWT claims:
   - Dashboard → JWT Templates → Default → add:
   ```json
   "email": "{{user.primary_email_address}}"
   ```
4. Copy **Publishable Key** and **Secret Key**

### 3. Cloudinary (Image Storage)
1. Go to [cloudinary.com](https://cloudinary.com) and create a free account
2. Copy **Cloud Name**, **API Key**, **API Secret** from dashboard

### 4. Google Gemini AI
1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Create an API Key

---

## How to Run

### Option 1: Development Mode

#### Step 1: Clone and install dependencies

```bash
# Clone project
git clone <repo-url>
cd blog-app

# Install backend
cd backend
cp .env.example .env
npm install

# Install frontend
cd ../frontend
cp .env.example .env
npm install
```

#### Step 2: Configure environment variables

**backend/.env:**
```env
PORT=5000
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
CLERK_SECRET_KEY=sk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_KEY=your_gemini_api_key
ADMIN_EMAIL=your-email@example.com
FRONTEND_URL=http://localhost:5173
```

**frontend/.env:**
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:5000
VITE_ADMIN_EMAIL=your-email@example.com
```

#### Step 3: Start the application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

---

### Option 2: Docker Mode

#### Step 1: Configure environment

```bash
# Create .env file from template
cp .env.example .env
```

Edit the `.env` file in the root directory:

```env
# Database
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

# Clerk
CLERK_SECRET_KEY=sk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Gemini
GEMINI_API_KEY=your_gemini_api_key

# Admin
ADMIN_EMAIL=your-email@example.com
VITE_ADMIN_EMAIL=your-email@example.com

# URLs
VITE_API_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173
```

#### Step 2: Build and run

```bash
# Build and start
docker-compose up --build

# Or run in detached mode
docker-compose up --build -d
```

#### Step 3: Access the application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Health check:** http://localhost:5000/health

#### Useful Docker commands

```bash
# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop application
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Rebuild a specific service
docker-compose up --build backend
docker-compose up --build frontend
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/blogs` | Public | List blogs (search, category, pagination) |
| GET | `/api/blogs/:id` | Public | Get single blog |
| GET | `/api/blogs/:id/related` | Public | Related blogs |
| POST | `/api/blogs` | Admin | Create blog |
| PUT | `/api/blogs/:id` | Admin | Update blog |
| DELETE | `/api/blogs/:id` | Admin | Delete blog |
| GET | `/api/blogs/admin/all` | Admin | All blogs including drafts |
| GET | `/api/blogs/:id/comments` | Public | Get comments |
| POST | `/api/blogs/:id/comments` | Auth | Add comment |
| GET | `/api/comments/admin` | Admin | All comments |
| DELETE | `/api/comments/:id` | Admin | Delete comment |
| POST | `/api/ai/generate` | Admin | Generate blog content from title |
| GET | `/health` | Public | Health check |

---

## Features

- **Authentication:** Clerk with Google OAuth
- **Authorization:** Admin-only routes for blog management
- **AI Integration:** Gemini AI for grammar correction and content generation
- **Image Storage:** Cloudinary for image upload and optimization
- **Rich Text Editor:** React Quill for blog authoring
- **Dark Mode:** Dark/light theme support
- **Responsive Design:** Tailwind CSS
- **Rate Limiting:** API protection against spam
- **Security:** Helmet, CORS, input sanitization

---

## Troubleshooting

### Database Connection Error
- Check `DATABASE_URL` format is correct
- Ensure IP is whitelisted (Neon)
- Run schema.sql to create tables

### Clerk Authentication Error
- Check keys are correct (pk_test for frontend, sk_test for backend)
- Ensure `email` is added to JWT claims

### Cloudinary Upload Error
- Check Cloud Name, API Key, API Secret
- Ensure account has not exceeded quota

### Docker Issues
```bash
# Complete reset
docker-compose down -v
docker system prune -f
docker-compose up --build
```

---

## License

MIT
