# Weekly Menu Planner - Setup Instructions

## 🚀 Quick Start Guide

This guide will help you set up and run the Weekly Menu Planner application locally.

## Prerequisites

Ensure you have the following installed:

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** v9+ (comes with Node.js)
- **PostgreSQL** v15+ ([Download](https://www.postgresql.org/download/))
- **Redis** v7+ ([Download](https://redis.io/download))
- **Git** ([Download](https://git-scm.com/downloads))

### Verify Installation

```bash
node --version    # Should show v18.x or higher
npm --version     # Should show 9.x or higher
psql --version    # Should show 15.x or higher
redis-server --version  # Should show 7.x or higher
```

## 📦 Installation Steps

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd weekly-menu-planner
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

This will install all required backend packages including:
- Express.js, TypeScript, PostgreSQL client, Redis client
- Authentication libraries (JWT, bcrypt)
- API integration tools (Axios)
- And more...

### Step 3: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

This will install:
- React 18, TypeScript, Vite
- Material-UI components
- Redux Toolkit for state management
- PWA support libraries
- And more...

### Step 4: Set Up PostgreSQL Database

#### Option A: Using psql Command Line

```bash
# Connect to PostgreSQL
psql postgres

# Create database and user
CREATE DATABASE menu_planner;
CREATE USER menu_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE menu_planner TO menu_user;

# Exit psql
\q

# Run migrations
cd backend
psql -U menu_user -d menu_planner -f migrations/001_create_tables.sql
```

#### Option B: Using GUI Tool (pgAdmin, TablePlus, etc.)

1. Open your PostgreSQL GUI tool
2. Create a new database named `menu_planner`
3. Create a user `menu_user` with a secure password
4. Grant all privileges to the user
5. Run the SQL script from `backend/migrations/001_create_tables.sql`

### Step 5: Set Up Redis

#### macOS (using Homebrew)
```bash
brew install redis
brew services start redis
```

#### Ubuntu/Debian
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

#### Windows
Download from [Redis for Windows](https://github.com/microsoftarchive/redis/releases)

#### Verify Redis is Running
```bash
redis-cli ping
# Should return: PONG
```

### Step 6: Configure Environment Variables

#### Backend Configuration

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your settings:

```env
# Server
NODE_ENV=development
PORT=3001

# Database - UPDATE THESE
DB_HOST=localhost
DB_PORT=5432
DB_NAME=menu_planner
DB_USER=menu_user
DB_PASSWORD=your_secure_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT - CHANGE THESE IN PRODUCTION
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key-min-32-characters

# Spoonacular API - GET YOUR KEY
SPOONACULAR_API_KEY=your_api_key_here

# CORS
CORS_ORIGIN=http://localhost:5173
```

#### Frontend Configuration

```bash
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:3001/api/v1
VITE_APP_NAME=Weekly Menu Planner
```

### Step 7: Get API Keys

#### Spoonacular API (Required)

1. Visit [Spoonacular API Console](https://spoonacular.com/food-api/console)
2. Sign up for a free account
3. Get your API key from the dashboard
4. Add it to `backend/.env` as `SPOONACULAR_API_KEY`

**Free Tier:** 150 requests/day

#### Edamam API (Optional - Backup)

1. Visit [Edamam Developer Portal](https://developer.edamam.com/)
2. Sign up for Recipe Search API
3. Get your APP ID and APP KEY
4. Add to `backend/.env`:
   ```
   EDAMAM_APP_ID=your_app_id
   EDAMAM_APP_KEY=your_app_key
   ```

## 🏃 Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3001
📝 Environment: development
🔗 Health check: http://localhost:3001/health
✅ Database connected
✅ Redis connected
```

### Start Frontend Development Server

Open a new terminal:

```bash
cd frontend
npm run dev
```

You should see:
```
VITE v5.0.8  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Access the Application

Open your browser and navigate to:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/health
- **API Status:** http://localhost:3001/api/v1/status

## ✅ Verify Setup

### Test Backend

```bash
# Health check
curl http://localhost:3001/health

# API status
curl http://localhost:3001/api/v1/status
```

### Test Database Connection

```bash
psql -U menu_user -d menu_planner -c "SELECT COUNT(*) FROM users;"
```

### Test Redis Connection

```bash
redis-cli ping
# Should return: PONG
```

## 🛠️ Development Workflow

### Backend Development

```bash
cd backend

# Start dev server with hot reload
npm run dev

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format

# Build for production
npm run build
```

### Frontend Development

```bash
cd frontend

# Start dev server
npm run dev

# Run tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📝 Next Steps

1. ✅ Complete setup (you're here!)
2. 📖 Read the [ARCHITECTURE.md](./ARCHITECTURE.md) to understand the system
3. 🗺️ Follow the [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md) for development
4. 🎨 Check [UI_WIREFRAMES.md](./UI_WIREFRAMES.md) for design guidelines
5. 🔌 Review [RECIPE_API_INTEGRATION.md](./RECIPE_API_INTEGRATION.md) for API details

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port 3001
lsof -i :3001
# Kill process
kill -9 <PID>

# Or use different port in backend/.env
PORT=3002
```

### Database Connection Error

```bash
# Check PostgreSQL is running
pg_isready

# Restart PostgreSQL
# macOS
brew services restart postgresql@15
# Linux
sudo systemctl restart postgresql
```

### Redis Connection Error

```bash
# Check Redis is running
redis-cli ping

# Restart Redis
# macOS
brew services restart redis
# Linux
sudo systemctl restart redis
```

### Module Not Found Errors

```bash
# Clear and reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

The TypeScript errors you see before installing dependencies are normal. They will disappear after running `npm install`.

## 📚 Additional Resources

- [Node.js Documentation](https://nodejs.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/documentation)
- [React Documentation](https://react.dev/)
- [Material-UI Documentation](https://mui.com/)
- [Spoonacular API Docs](https://spoonacular.com/food-api/docs)

## 🆘 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Review the documentation files
3. Check existing GitHub issues
4. Create a new issue with:
   - Error message
   - Steps to reproduce
   - Your environment (OS, Node version, etc.)

## 🎉 Success!

If you've completed all steps and both servers are running without errors, congratulations! You're ready to start developing.

Visit http://localhost:5173 to see your application!

---

**Happy Coding! 🚀**