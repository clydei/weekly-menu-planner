# Weekly Dinner Menu Planner - Architecture Document

## Project Overview

A Progressive Web App (PWA) for planning weekly dinner menus based on protein ingredients, with recipes limited to 30-45 minutes preparation time using ingredients available in Danish grocery stores.

## Technology Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **State Management**: Redux Toolkit or Zustand
- **UI Library**: Material-UI (MUI) or Tailwind CSS + Headless UI
- **PWA**: Workbox for service workers and offline support
- **Build Tool**: Vite
- **Testing**: Jest + React Testing Library
- **Internationalization**: i18next (Danish/English support)

### Backend
- **Runtime**: Node.js 18+ LTS
- **Framework**: Express.js or Fastify
- **Language**: TypeScript
- **API Style**: RESTful API
- **Authentication**: JWT with refresh tokens
- **Validation**: Zod or Joi
- **Testing**: Jest + Supertest

### Database
- **Primary DB**: PostgreSQL 15+
  - User accounts and preferences
  - Saved recipes and menus
  - Recipe metadata and ratings
- **Cache Layer**: Redis
  - Session management
  - API response caching
  - Rate limiting

### External Services
- **Recipe APIs**:
  - Spoonacular API (primary - supports ingredient search, time filters)
  - Edamam Recipe Search API (backup)
  - TheMealDB API (free alternative)
- **Web Scraping** (if needed):
  - Puppeteer or Cheerio for Danish recipe sites
  - Sites: arla.dk, valdemarsro.dk, madopskrifter.nu
- **Image Storage**: Cloudinary or AWS S3
- **Email Service**: SendGrid or AWS SES

### DevOps & Hosting
- **Version Control**: Git + GitHub
- **CI/CD**: GitHub Actions
- **Hosting Options**:
  - Frontend: Vercel, Netlify, or AWS Amplify
  - Backend: Railway, Render, or AWS ECS
  - Database: Railway, Supabase, or AWS RDS
- **Monitoring**: Sentry (errors), LogRocket (user sessions)
- **Analytics**: Google Analytics or Plausible

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer (PWA)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   React UI   │  │Service Worker│  │ IndexedDB    │      │
│  │  Components  │  │  (Offline)   │  │  (Cache)     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                    HTTPS/REST API
                            │
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │     Auth     │  │Rate Limiting │  │   Logging    │      │
│  │  Middleware  │  │  Middleware  │  │  Middleware  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    User      │  │    Recipe    │  │     Menu     │      │
│  │   Service    │  │   Service    │  │   Service    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│                     Data Layer                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  PostgreSQL  │  │    Redis     │  │  External    │      │
│  │   Database   │  │    Cache     │  │  Recipe APIs │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  locale VARCHAR(10) DEFAULT 'da-DK',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### User Preferences Table
```sql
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
```

### Recipes Table
```sql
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

CREATE INDEX idx_recipes_protein ON recipes(main_protein);
CREATE INDEX idx_recipes_total_time ON recipes(total_time);
CREATE INDEX idx_recipes_tags ON recipes USING GIN(tags);
```

### Weekly Menus Table
```sql
CREATE TABLE weekly_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  week_start_date DATE NOT NULL,
  name VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, week_start_date)
);
```

### Menu Items Table
```sql
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID REFERENCES weekly_menus(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### User Recipe Ratings Table
```sql
CREATE TABLE recipe_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, recipe_id)
);
```

### Shopping Lists Table
```sql
CREATE TABLE shopping_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID REFERENCES weekly_menus(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### User Management
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile
- `GET /api/users/preferences` - Get user preferences
- `PUT /api/users/preferences` - Update user preferences

### Recipe Search & Management
- `GET /api/recipes/search` - Search recipes by protein, time, etc.
  - Query params: `protein`, `maxTime`, `cuisine`, `tags`, `page`, `limit`
- `GET /api/recipes/:id` - Get recipe details
- `POST /api/recipes` - Save external recipe to database
- `GET /api/recipes/saved` - Get user's saved recipes
- `POST /api/recipes/:id/rate` - Rate a recipe
- `GET /api/recipes/recommendations` - Get personalized recommendations

### Weekly Menu Management
- `GET /api/menus` - Get user's menus
- `POST /api/menus` - Create new weekly menu
- `GET /api/menus/:id` - Get specific menu
- `PUT /api/menus/:id` - Update menu
- `DELETE /api/menus/:id` - Delete menu
- `POST /api/menus/:id/items` - Add recipe to menu
- `PUT /api/menus/:id/items/:itemId` - Update menu item
- `DELETE /api/menus/:id/items/:itemId` - Remove recipe from menu

### Shopping List
- `GET /api/menus/:id/shopping-list` - Generate shopping list from menu
- `PUT /api/menus/:id/shopping-list` - Update shopping list

## Frontend Component Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Card/
│   │   ├── Modal/
│   │   └── Loading/
│   ├── layout/
│   │   ├── Header/
│   │   ├── Navigation/
│   │   ├── Footer/
│   │   └── Sidebar/
│   ├── auth/
│   │   ├── LoginForm/
│   │   ├── RegisterForm/
│   │   └── PasswordReset/
│   ├── recipe/
│   │   ├── RecipeCard/
│   │   ├── RecipeDetail/
│   │   ├── RecipeSearch/
│   │   ├── RecipeFilters/
│   │   └── RecipeRating/
│   ├── menu/
│   │   ├── WeeklyCalendar/
│   │   ├── MenuPlanner/
│   │   ├── DaySlot/
│   │   └── MenuSummary/
│   └── shopping/
│       ├── ShoppingList/
│       └── ShoppingItem/
├── pages/
│   ├── Home/
│   ├── Search/
│   ├── MenuPlanner/
│   ├── ShoppingList/
│   ├── Profile/
│   └── RecipeDetail/
├── hooks/
│   ├── useAuth.ts
│   ├── useRecipes.ts
│   ├── useMenu.ts
│   └── useOffline.ts
├── services/
│   ├── api.ts
│   ├── auth.ts
│   ├── recipes.ts
│   └── storage.ts
├── store/
│   ├── slices/
│   │   ├── authSlice.ts
│   │   ├── recipeSlice.ts
│   │   └── menuSlice.ts
│   └── store.ts
├── utils/
│   ├── validation.ts
│   ├── formatting.ts
│   └── constants.ts
└── types/
    ├── user.ts
    ├── recipe.ts
    └── menu.ts
```

## Key Features & User Flows

### 1. Recipe Search Flow
```
User Input (Protein) → Filter by Time (30/45 min) → 
API Search → Filter Danish Ingredients → Display Results → 
Save to Favorites or Add to Menu
```

### 2. Weekly Menu Planning Flow
```
Select Week → Choose Day → Search/Browse Recipes → 
Add to Day Slot → Repeat for Week → Generate Shopping List
```

### 3. Offline Support
- Cache recently viewed recipes
- Store current week's menu locally
- Queue menu changes for sync when online
- Display offline indicator

## Recipe Search Strategy

### Primary: Spoonacular API
- Endpoint: `/recipes/complexSearch`
- Filters: `type=main course`, `maxReadyTime=45`, `addRecipeInformation=true`
- Ingredient matching: Use `includeIngredients` parameter
- Danish ingredient validation: Post-filter results

### Secondary: Custom Recipe Database
- Scrape popular Danish recipe sites
- Store in PostgreSQL with full-text search
- Update weekly via scheduled jobs

### Ingredient Validation
- Maintain list of common Danish grocery items
- Cross-reference recipe ingredients
- Flag recipes with hard-to-find ingredients
- Suggest substitutions

## PWA Requirements

### Manifest.json
```json
{
  "name": "Weekly Menu Planner",
  "short_name": "MenuPlanner",
  "description": "Plan your weekly dinners with ease",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#4CAF50",
  "icons": [
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Service Worker Strategy
- **Cache First**: Static assets (CSS, JS, images)
- **Network First**: API calls with fallback to cache
- **Stale While Revalidate**: Recipe images
- **Background Sync**: Menu updates when offline

### Offline Capabilities
- View saved recipes
- Browse current week's menu
- Make menu changes (synced when online)
- View cached shopping list

## Security Considerations

1. **Authentication**
   - JWT with short expiration (15 min)
   - Refresh tokens stored in httpOnly cookies
   - CSRF protection

2. **Data Protection**
   - HTTPS only
   - Input validation on all endpoints
   - SQL injection prevention (parameterized queries)
   - XSS prevention (sanitize user input)

3. **Rate Limiting**
   - API: 100 requests per 15 minutes per user
   - Recipe search: 20 requests per minute
   - Login attempts: 5 per 15 minutes

4. **Privacy**
   - GDPR compliant
   - User data export functionality
   - Account deletion with data purge

## Performance Optimization

1. **Frontend**
   - Code splitting by route
   - Lazy loading images
   - Virtual scrolling for recipe lists
   - Debounced search input

2. **Backend**
   - Redis caching for frequent queries
   - Database query optimization with indexes
   - API response compression
   - CDN for static assets

3. **Database**
   - Connection pooling
   - Query result caching
   - Indexed columns for search

## Deployment Strategy

### Development Environment
- Local PostgreSQL + Redis
- Mock external APIs for testing
- Hot reload for frontend and backend

### Staging Environment
- Deployed on Railway/Render
- Separate database instance
- Real API keys (test accounts)

### Production Environment
- Auto-deploy from main branch
- Database backups (daily)
- Monitoring and alerting
- Blue-green deployment

## Testing Strategy

### Frontend Testing
- Unit tests: Components, hooks, utilities
- Integration tests: User flows
- E2E tests: Critical paths (Playwright)
- Accessibility testing (axe-core)

### Backend Testing
- Unit tests: Services, utilities
- Integration tests: API endpoints
- Load testing: API performance
- Security testing: OWASP Top 10

## Future Enhancements

1. **Phase 2 Features**
   - Meal prep instructions
   - Nutritional tracking
   - Recipe scaling for servings
   - Family sharing (multiple users per household)

2. **Phase 3 Features**
   - AI-powered recipe recommendations
   - Voice input for adding recipes
   - Integration with grocery delivery services
   - Recipe video tutorials

3. **Phase 4 Features**
   - Social features (share menus)
   - Recipe collections/cookbooks
   - Seasonal ingredient suggestions
   - Cost estimation per meal

## Success Metrics

- User retention rate (weekly active users)
- Average recipes saved per user
- Menu completion rate (7 days planned)
- Recipe search to save conversion rate
- App installation rate (PWA)
- Average session duration
- Shopping list generation rate

## Timeline Estimate

- **Week 1-2**: Project setup, database design, API structure
- **Week 3-4**: Authentication, user management
- **Week 5-6**: Recipe search integration, filtering logic
- **Week 7-8**: Menu planning functionality
- **Week 9-10**: Shopping list generation, PWA features
- **Week 11-12**: Testing, bug fixes, deployment
- **Week 13**: Beta testing and refinements

Total: ~3 months for MVP