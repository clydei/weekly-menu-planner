# Weekly Menu Planner - Backend

Backend API server for the Weekly Menu Planner application.

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your configuration
```

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_HOST` - Redis host
- `JWT_SECRET` - Secret key for JWT tokens
- `SPOONACULAR_API_KEY` - Spoonacular API key

### 3. Set Up Database

```bash
# Create PostgreSQL database
createdb menu_planner

# Or using psql
psql postgres
CREATE DATABASE menu_planner;
CREATE USER menu_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE menu_planner TO menu_user;
\q

# Run migrations
psql -U menu_user -d menu_planner -f migrations/001_create_tables.sql
```

### 4. Start Redis

```bash
# macOS
brew services start redis

# Linux
sudo systemctl start redis

# Or run directly
redis-server
```

### 5. Run Development Server

```bash
npm run dev
```

Server will start on http://localhost:3001

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run format` - Format code with Prettier

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/logout` - Logout user
- `POST /api/v1/auth/refresh` - Refresh access token

### Recipes
- `GET /api/v1/recipes/search` - Search recipes
- `GET /api/v1/recipes/:id` - Get recipe details
- `POST /api/v1/recipes` - Save recipe
- `POST /api/v1/recipes/:id/rate` - Rate recipe

### Menus
- `GET /api/v1/menus` - Get user menus
- `POST /api/v1/menus` - Create menu
- `GET /api/v1/menus/:id` - Get menu details
- `PUT /api/v1/menus/:id` - Update menu
- `DELETE /api/v1/menus/:id` - Delete menu

### Shopping Lists
- `GET /api/v1/menus/:id/shopping-list` - Generate shopping list

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── services/        # Business logic
│   ├── models/          # Database models
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   ├── types/           # TypeScript types
│   └── server.ts        # Entry point
├── migrations/          # Database migrations
├── tests/              # Test files
└── package.json
```

## Development

### Adding New Routes

1. Create controller in `src/controllers/`
2. Create service in `src/services/`
3. Add route in `src/routes/`
4. Register route in `server.ts`

### Database Queries

Use the PostgreSQL pool from `src/config/database.ts`:

```typescript
import pool from '../config/database';

const result = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
```

### Caching

Use Redis from `src/config/redis.ts`:

```typescript
import redis from '../config/redis';

await redis.set('key', JSON.stringify(data), 'EX', 3600);
const cached = await redis.get('key');
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Deployment

See main README.md for deployment instructions.