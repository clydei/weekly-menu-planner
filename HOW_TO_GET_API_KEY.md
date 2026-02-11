# How to Get and Add Spoonacular API Key

## Step 1: Get Your Spoonacular API Key

### 1. Visit Spoonacular Website
Go to: https://spoonacular.com/food-api/console

### 2. Sign Up for Free Account
- Click "Get Started" or "Sign Up"
- Fill in your details:
  - Email address
  - Password
  - Name (optional)
- Agree to terms and conditions
- Click "Sign Up"

### 3. Verify Your Email
- Check your email inbox
- Click the verification link sent by Spoonacular
- This activates your account

### 4. Access Your Dashboard
- Log in to https://spoonacular.com/food-api/console
- You'll see your dashboard with your API key

### 5. Copy Your API Key
- Look for "Your API Key" section
- Click to reveal or copy the key
- It looks like: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

### Free Tier Limits
- **150 requests per day**
- **1 request per second**
- Perfect for development and testing!

## Step 2: Add API Key to Your Project

### For Backend (.env file)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create .env file from example:**
   ```bash
   cp .env.example .env
   ```

3. **Open .env file in your editor:**
   ```bash
   # Using VS Code
   code .env
   
   # Or using nano
   nano .env
   
   # Or using vim
   vim .env
   ```

4. **Find the SPOONACULAR_API_KEY line:**
   ```env
   SPOONACULAR_API_KEY=your_spoonacular_api_key
   ```

5. **Replace with your actual API key:**
   ```env
   SPOONACULAR_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
   ```

6. **Save the file**

### Complete Backend .env Example

Here's what your complete `backend/.env` file should look like:

```env
# Server
NODE_ENV=development
PORT=3001
API_VERSION=v1

# Database
DATABASE_URL=postgresql://menu_user:your_password@localhost:5432/menu_planner
DB_HOST=localhost
DB_PORT=5432
DB_NAME=menu_planner
DB_USER=menu_user
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT - Generate secure random strings for production
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key-min-32-chars
REFRESH_TOKEN_EXPIRES_IN=7d

# External APIs
SPOONACULAR_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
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
```

## Step 3: Verify API Key Works

### Test with curl:

```bash
# Replace YOUR_API_KEY with your actual key
curl "https://api.spoonacular.com/recipes/complexSearch?apiKey=YOUR_API_KEY&query=chicken&number=2"
```

### Expected Response:
```json
{
  "results": [
    {
      "id": 716429,
      "title": "Pasta with Garlic, Scallions, Cauliflower & Breadcrumbs",
      "image": "https://spoonacular.com/recipeImages/716429-312x231.jpg",
      ...
    }
  ],
  "offset": 0,
  "number": 2,
  "totalResults": 100
}
```

### If You Get an Error:
- **401 Unauthorized**: API key is invalid or not activated
- **402 Payment Required**: You've exceeded your daily quota
- **403 Forbidden**: API key doesn't have permission

## Step 4: Start Your Backend Server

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

## Important Security Notes

### ⚠️ NEVER commit .env files to Git!

The `.env` file is already in `.gitignore`, but double-check:

```bash
# Check if .env is ignored
git status

# .env should NOT appear in the list
# If it does, add it to .gitignore:
echo ".env" >> .gitignore
```

### 🔒 For Production:

1. **Use environment variables** in your hosting platform:
   - Vercel: Project Settings → Environment Variables
   - Railway: Variables tab
   - Heroku: Config Vars
   - AWS: Parameter Store or Secrets Manager

2. **Never hardcode API keys** in your source code

3. **Rotate keys regularly** if exposed

4. **Use different keys** for development and production

## Troubleshooting

### Problem: "Cannot find module 'dotenv'"
**Solution:** Install dependencies first
```bash
cd backend
npm install
```

### Problem: API key not loading
**Solution:** Restart your server after adding the key
```bash
# Stop server (Ctrl+C)
# Start again
npm run dev
```

### Problem: "Invalid API key"
**Solution:** 
1. Check for extra spaces in .env file
2. Make sure you copied the entire key
3. Verify key is activated in Spoonacular dashboard

### Problem: "Quota exceeded"
**Solution:**
- Free tier: 150 requests/day
- Wait until next day (resets at midnight UTC)
- Or upgrade to paid plan

## Alternative: Use Mock Data for Development

If you don't want to use the API immediately, you can use mock data:

```typescript
// backend/src/services/recipe.service.ts
const mockRecipes = [
  {
    id: '1',
    title: 'Quick Chicken Pasta',
    totalTime: 30,
    // ... more mock data
  }
];
```

## Need Help?

- **Spoonacular Support**: support@spoonacular.com
- **Documentation**: https://spoonacular.com/food-api/docs
- **Pricing**: https://spoonacular.com/food-api/pricing

---

## Quick Reference

```bash
# 1. Get API key from:
https://spoonacular.com/food-api/console

# 2. Add to backend/.env:
SPOONACULAR_API_KEY=your_actual_key_here

# 3. Test it:
curl "https://api.spoonacular.com/recipes/complexSearch?apiKey=YOUR_KEY&query=chicken&number=1"

# 4. Start server:
cd backend && npm run dev
```

That's it! You're ready to use the Spoonacular API! 🎉