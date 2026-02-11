# Weekly Menu Planner - Project Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js**: v18.x or higher ([Download](https://nodejs.org/))
- **npm** or **yarn**: Latest version
- **PostgreSQL**: v15.x or higher ([Download](https://www.postgresql.org/download/))
- **Redis**: v7.x or higher ([Download](https://redis.io/download))
- **Git**: Latest version ([Download](https://git-scm.com/downloads))
- **Code Editor**: VS Code recommended ([Download](https://code.visualstudio.com/))

### Verify Installation

```bash
node --version    # Should show v18.x or higher
npm --version     # Should show 9.x or higher
psql --version    # Should show 15.x or higher
redis-server --version  # Should show 7.x or higher
git --version     # Should show 2.x or higher
```

---

## Project Structure

```
weekly-menu-planner/
├── frontend/                 # React PWA application
│   ├── public/
│   │   ├── icons/           # PWA icons
│   │   ├── manifest.json    # PWA manifest
│   │   └── index.html
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom hooks
│   │   ├── services/        # API services
│   │   ├── store/           # State management
│   │   ├── types/           # TypeScript types
│   │   ├── utils/           # Utility functions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env.example
├── backend/                  # Node.js API server
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── services/        # Business logic
│   │   ├── models/          # Database models
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Utility functions
│   │   ├── types/           # TypeScript types
│   │   ├── config/          # Configuration
│   │   └── server.ts        # Entry point
│   ├── tests/               # Test files
│   ├── migrations/          # Database migrations
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── docs/                     # Documentation
├── .gitignore
└── README.md
```

---

## Step 1: Clone or Create Repository

### Option A: Create New Repository

```bash
# Create project directory
mkdir weekly-menu-planner
cd weekly-menu-planner

# Initialize Git
git init

# Create .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
.pnp
.pnp.js

# Testing
coverage/

# Production
build/
dist/

# Environment variables
.env
.env.local
.env.production

# Logs
logs/
*.log
npm-debug.log*

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Database
*.db
*.sqlite

# Redis
dump.rdb
EOF
```

### Option B: Clone Existing Repository

```bash
git clone <repository-url>
cd weekly-menu-planner
```

---

## Step 2: Backend Setup

### 2.1 Initialize Backend Project

```bash
# Create backend directory
mkdir backend
cd backend

# Initialize npm project
npm init -y

# Install dependencies
npm install express cors helmet morgan dotenv
npm install bcryptjs jsonwebtoken
npm install pg redis ioredis
npm install axios
npm install zod
npm install winston

# Install dev dependencies
npm install -D typescript @types/node @types/express
npm install -D @types/cors @types/bcryptjs @types/jsonwebtoken
npm install -D ts-node nodemon
npm install -D jest @types/jest ts-jest supertest @types/supertest
npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
npm install -D prettier
```

### 2.2 Configure TypeScript

```bash
# Create tsconfig.json
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
EOF
```

### 2.3 Create Environment File

```bash
# Create .env.example
cat > .env.example << 'EOF'
# Server
NODE_ENV=development
PORT=3001
API_VERSION=v1

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/menu_planner
DB_HOST=localhost
DB_PORT=5432
DB_NAME=menu_planner
DB_USER=your_username
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key
REFRESH_TOKEN_EXPIRES_IN=7d

# External APIs
SPOONACULAR_API_KEY=your_spoonacular_api_key
SPOONACULAR_BASE_URL=https://api.spoonacular.com
EDAMAM_APP_ID=your_edamam_app_id
EDAMAM_APP_KEY=your_edamam_app_key

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# CORS
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF

# Copy to .env and fill in your values
cp .env.example .env
```

### 2.4 Update package.json Scripts

```json
{
  "scripts": {
    "dev": "nodemon --exec ts-node src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "lint": "eslint src/**/*.ts",
    "format": "prettier --write \"src/**/*.ts\""
  }
}
```

### 2.5 Create Basic Server

```bash
# Create src directory
mkdir -p src/{controllers,services,models,middleware,routes,utils,types,config}

# Create server.ts
cat > src/server.ts << 'EOF'
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.get('/api/v1/status', (req, res) => {
  res.json({ message: 'Weekly Menu Planner API', version: '1.0.0' });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
EOF
```

---

## Step 3: Database Setup

### 3.1 Install PostgreSQL

**macOS (using Homebrew):**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download installer from https://www.postgresql.org/download/windows/

### 3.2 Create Database

```bash
# Connect to PostgreSQL
psql postgres

# Create database and user
CREATE DATABASE menu_planner;
CREATE USER menu_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE menu_planner TO menu_user;

# Exit psql
\q
```

### 3.3 Run Database Migrations

```bash
# Create migrations directory
mkdir -p backend/migrations

# Create initial migration
cat > backend/migrations/001_create_tables.sql << 'EOF'
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  locale VARCHAR(10) DEFAULT 'da-DK',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- User preferences table
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  dietary_restrictions JSONB DEFAULT '[]',
  allergies JSONB DEFAULT '[]',
  favorite_proteins JSONB DEFAULT '[]',
  max_prep_time INTEGER DEFAULT 45,
  household_size INTEGER DEFAULT 2,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Recipes table
CREATE TABLE recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id VARCHAR(255),
  source VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  prep_time INTEGER NOT NULL,
  cook_time INTEGER,
  total_time INTEGER NOT NULL,
  servings INTEGER,
  difficulty VARCHAR(20),
  image_url TEXT,
  source_url TEXT,
  ingredients JSONB NOT NULL,
  instructions JSONB NOT NULL,
  nutrition JSONB,
  tags JSONB DEFAULT '[]',
  main_protein VARCHAR(50),
  cuisine VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT check_total_time CHECK (total_time <= 45)
);

-- Weekly menus table
CREATE TABLE weekly_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  week_start_date DATE NOT NULL,
  name VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, week_start_date)
);

-- Menu items table
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID REFERENCES weekly_menus(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Recipe ratings table
CREATE TABLE recipe_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, recipe_id)
);

-- Shopping lists table
CREATE TABLE shopping_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID REFERENCES weekly_menus(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_recipes_protein ON recipes(main_protein);
CREATE INDEX idx_recipes_total_time ON recipes(total_time);
CREATE INDEX idx_recipes_tags ON recipes USING GIN(tags);
CREATE INDEX idx_menu_items_menu_id ON menu_items(menu_id);
CREATE INDEX idx_menu_items_day ON menu_items(day_of_week);
EOF

# Run migration
psql -U menu_user -d menu_planner -f backend/migrations/001_create_tables.sql
```

---

## Step 4: Redis Setup

### 4.1 Install Redis

**macOS (using Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
```

**Windows:**
Download from https://github.com/microsoftarchive/redis/releases

### 4.2 Test Redis Connection

```bash
redis-cli ping
# Should return: PONG
```

---

## Step 5: Frontend Setup

### 5.1 Initialize Frontend Project

```bash
# Go back to root directory
cd ..

# Create React + TypeScript + Vite project
npm create vite@latest frontend -- --template react-ts

# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Install additional packages
npm install react-router-dom
npm install @reduxjs/toolkit react-redux
npm install axios
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
# OR for Tailwind CSS:
# npm install -D tailwindcss postcss autoprefixer
# npx tailwindcss init -p

# Install PWA dependencies
npm install workbox-window
npm install -D vite-plugin-pwa

# Install dev dependencies
npm install -D @types/react-router-dom
```

### 5.2 Configure Vite for PWA

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'robots.txt', 'icons/*.png'],
      manifest: {
        name: 'Weekly Menu Planner',
        short_name: 'MenuPlanner',
        description: 'Plan your weekly dinners with ease',
        theme_color: '#4CAF50',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: '/icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\./,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 300
              }
            }
          }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
});
```

### 5.3 Create Environment File

```bash
# Create .env.example
cat > .env.example << 'EOF'
VITE_API_URL=http://localhost:3001/api/v1
VITE_APP_NAME=Weekly Menu Planner
EOF

# Copy to .env
cp .env.example .env
```

---

## Step 6: Get API Keys

### 6.1 Spoonacular API

1. Visit https://spoonacular.com/food-api/console
2. Sign up for a free account
3. Get your API key from the dashboard
4. Add to `backend/.env`:
   ```
   SPOONACULAR_API_KEY=your_api_key_here
   ```

### 6.2 Edamam API (Optional)

1. Visit https://developer.edamam.com/
2. Sign up for Recipe Search API
3. Get your APP ID and APP KEY
4. Add to `backend/.env`:
   ```
   EDAMAM_APP_ID=your_app_id
   EDAMAM_APP_KEY=your_app_key
   ```

---

## Step 7: Run the Application

### 7.1 Start Backend

```bash
cd backend
npm run dev
```

Backend should be running on http://localhost:3001

### 7.2 Start Frontend

```bash
# In a new terminal
cd frontend
npm run dev
```

Frontend should be running on http://localhost:5173

### 7.3 Verify Setup

1. Open http://localhost:5173 in your browser
2. Check backend health: http://localhost:3001/health
3. Check API status: http://localhost:3001/api/v1/status

---

## Step 8: Development Tools

### 8.1 VS Code Extensions (Recommended)

- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)
- GitLens
- Thunder Client (API testing)
- PostgreSQL (database management)

### 8.2 Database GUI Tools

- **pgAdmin**: https://www.pgadmin.org/
- **DBeaver**: https://dbeaver.io/
- **TablePlus**: https://tableplus.com/

### 8.3 API Testing Tools

- **Thunder Client** (VS Code extension)
- **Postman**: https://www.postman.com/
- **Insomnia**: https://insomnia.rest/

---

## Step 9: Testing Setup

### 9.1 Backend Tests

```bash
cd backend

# Create test file
mkdir -p tests
cat > tests/health.test.ts << 'EOF'
import request from 'supertest';
import app from '../src/server';

describe('Health Check', () => {
  it('should return 200 OK', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });
});
EOF

# Run tests
npm test
```

### 9.2 Frontend Tests

```bash
cd frontend

# Install testing libraries
npm install -D @testing-library/react @testing-library/jest-dom
npm install -D @testing-library/user-event vitest jsdom

# Run tests
npm test
```

---

## Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Find process using port 3001
lsof -i :3001
# Kill process
kill -9 <PID>
```

#### Database Connection Error
```bash
# Check PostgreSQL is running
pg_isready
# Restart PostgreSQL
brew services restart postgresql@15  # macOS
sudo systemctl restart postgresql    # Linux
```

#### Redis Connection Error
```bash
# Check Redis is running
redis-cli ping
# Restart Redis
brew services restart redis  # macOS
sudo systemctl restart redis # Linux
```

#### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## Next Steps

1. ✅ Complete project setup
2. 📖 Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
3. 🗺️ Follow [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md) for development
4. 🎨 Reference [UI_WIREFRAMES.md](./UI_WIREFRAMES.md) for UI design
5. 🔌 Check [RECIPE_API_INTEGRATION.md](./RECIPE_API_INTEGRATION.md) for API details
6. 🚀 Start building!

---

## Useful Commands

```bash
# Backend
cd backend
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm test             # Run tests
npm run lint         # Lint code

# Frontend
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm test             # Run tests

# Database
psql -U menu_user -d menu_planner  # Connect to database
pg_dump menu_planner > backup.sql  # Backup database
psql -U menu_user -d menu_planner < backup.sql  # Restore database

# Redis
redis-cli            # Connect to Redis
redis-cli FLUSHALL   # Clear all Redis data
```

---

## Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the documentation files
3. Check the GitHub issues
4. Ask for help in the project discussions

Happy coding! 🎉