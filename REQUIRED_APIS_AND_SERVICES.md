# Required APIs and Services for Weekly Menu Planner

## Overview

This document lists all external APIs and services needed for the Weekly Menu Planner application, categorized by priority.

---

## 🔴 REQUIRED (Must Have)

### 1. Spoonacular API ⭐ PRIMARY
**Purpose:** Recipe search, ingredient data, cooking instructions

**Why Required:** Core functionality - the main source for recipes

**Free Tier:** 150 requests/day (sufficient for development)

**How to Get:**
1. Visit: https://spoonacular.com/food-api/console
2. Sign up for free account
3. Get API key from dashboard

**Cost:**
- Free: 150 requests/day
- Basic: $0.004/request (after free tier)
- Paid plans: Starting at $49/month for 5,000 requests/day

**Add to backend/.env:**
```env
SPOONACULAR_API_KEY=your_key_here
SPOONACULAR_BASE_URL=https://api.spoonacular.com
```

**Documentation:** https://spoonacular.com/food-api/docs

---

## 🟡 RECOMMENDED (Backup/Enhancement)

### 2. Edamam Recipe Search API (Optional Backup)
**Purpose:** Backup recipe source if Spoonacular quota exceeded

**Why Recommended:** Provides redundancy and more recipe variety

**Free Tier:** 5,000 requests/month

**How to Get:**
1. Visit: https://developer.edamam.com/
2. Sign up for Recipe Search API
3. Get APP ID and APP KEY

**Cost:**
- Developer: Free (5,000 requests/month)
- Startup: $49/month (100,000 requests/month)

**Add to backend/.env:**
```env
EDAMAM_APP_ID=your_app_id
EDAMAM_APP_KEY=your_app_key
```

**Documentation:** https://developer.edamam.com/edamam-docs-recipe-api

**Status:** OPTIONAL - Can implement later

---

## 🟢 OPTIONAL (Nice to Have)

### 3. TheMealDB API (Free Alternative)
**Purpose:** Additional free recipe source

**Why Optional:** Limited features but completely free

**Free Tier:** Unlimited (with limitations)

**How to Get:**
1. Visit: https://www.themealdb.com/api.php
2. Free tier: Use test API key "1"
3. Patreon supporters get full access

**Cost:**
- Free: Limited access
- Patreon: $3/month for full access

**Add to backend/.env:**
```env
THEMEALDB_API_KEY=1
```

**Documentation:** https://www.themealdb.com/api.php

**Status:** OPTIONAL - Good for testing without API limits

---

### 4. SendGrid Email API (Optional)
**Purpose:** Send password reset emails, notifications

**Why Optional:** Only needed for email features

**Free Tier:** 100 emails/day

**How to Get:**
1. Visit: https://sendgrid.com/
2. Sign up for free account
3. Create API key in Settings → API Keys

**Cost:**
- Free: 100 emails/day
- Essentials: $19.95/month (50,000 emails/month)

**Add to backend/.env:**
```env
SENDGRID_API_KEY=your_key_here
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
```

**Documentation:** https://docs.sendgrid.com/

**Status:** OPTIONAL - Can use SMTP instead

---

### 5. Cloudinary (Optional)
**Purpose:** Image hosting and optimization for user-uploaded recipe images

**Why Optional:** Only needed if users can upload custom recipes

**Free Tier:** 25 GB storage, 25 GB bandwidth/month

**How to Get:**
1. Visit: https://cloudinary.com/
2. Sign up for free account
3. Get Cloud Name, API Key, and API Secret

**Cost:**
- Free: 25 GB storage + bandwidth
- Plus: $99/month (100 GB)

**Add to backend/.env:**
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Documentation:** https://cloudinary.com/documentation

**Status:** OPTIONAL - Can implement in Phase 2

---

## 🔵 INFRASTRUCTURE (Already Configured)

### 6. PostgreSQL Database ✅
**Purpose:** Store users, recipes, menus, ratings

**Status:** REQUIRED - Already configured in project

**Setup:**
```bash
# Install PostgreSQL
brew install postgresql@15  # macOS
sudo apt install postgresql # Linux

# Create database
createdb menu_planner
```

**Add to backend/.env:**
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=menu_planner
DB_USER=menu_user
DB_PASSWORD=your_password
```

---

### 7. Redis Cache ✅
**Purpose:** Cache API responses, session management, rate limiting

**Status:** REQUIRED - Already configured in project

**Setup:**
```bash
# Install Redis
brew install redis  # macOS
sudo apt install redis-server # Linux

# Start Redis
redis-server
```

**Add to backend/.env:**
```env
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

---

## 📊 Summary Table

| Service | Priority | Cost | Requests/Day (Free) | Required For |
|---------|----------|------|---------------------|--------------|
| **Spoonacular** | 🔴 REQUIRED | Free/Paid | 150 | Recipe search |
| **PostgreSQL** | 🔴 REQUIRED | Free | Unlimited | Data storage |
| **Redis** | 🔴 REQUIRED | Free | Unlimited | Caching |
| **Edamam** | 🟡 OPTIONAL | Free/Paid | ~167 | Backup recipes |
| **TheMealDB** | 🟢 OPTIONAL | Free | Unlimited* | Testing |
| **SendGrid** | 🟢 OPTIONAL | Free/Paid | 100 | Email |
| **Cloudinary** | 🟢 OPTIONAL | Free/Paid | N/A | Image hosting |

*Limited features on free tier

---

## 🚀 Quick Start - Minimum Required

To get started with development, you only need:

### 1. Spoonacular API Key
```bash
# Get from: https://spoonacular.com/food-api/console
SPOONACULAR_API_KEY=your_key_here
```

### 2. PostgreSQL Database
```bash
# Install and create database
createdb menu_planner
```

### 3. Redis Server
```bash
# Install and start
redis-server
```

### 4. JWT Secrets (Generate Random Strings)
```bash
# Generate secure random strings
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Add to backend/.env:
```env
JWT_SECRET=<generated_string_1>
REFRESH_TOKEN_SECRET=<generated_string_2>
```

---

## 💰 Cost Estimation

### Development (Free Tier)
- Spoonacular: FREE (150 requests/day)
- PostgreSQL: FREE (local)
- Redis: FREE (local)
- **Total: $0/month**

### Production (Small Scale - 100 users)
- Spoonacular: $49/month (5,000 requests/day)
- PostgreSQL: $7/month (Railway/Supabase)
- Redis: $5/month (Railway/Upstash)
- Hosting: $20/month (Vercel + Railway)
- **Total: ~$81/month**

### Production (Medium Scale - 1,000 users)
- Spoonacular: $149/month (50,000 requests/day)
- PostgreSQL: $25/month
- Redis: $15/month
- Hosting: $50/month
- **Total: ~$239/month**

---

## 🔐 Security Best Practices

### Never Commit API Keys!
```bash
# Always use .env files
# .env is already in .gitignore
```

### Use Different Keys for Development and Production
```env
# Development
SPOONACULAR_API_KEY=dev_key_here

# Production (set in hosting platform)
SPOONACULAR_API_KEY=prod_key_here
```

### Rotate Keys Regularly
- Change keys every 3-6 months
- Immediately rotate if exposed

### Use Environment Variables in Production
- Vercel: Project Settings → Environment Variables
- Railway: Variables tab
- Never hardcode in source code

---

## 📝 Setup Checklist

- [ ] Get Spoonacular API key
- [ ] Install PostgreSQL
- [ ] Install Redis
- [ ] Create backend/.env file
- [ ] Add all required environment variables
- [ ] Generate JWT secrets
- [ ] Test API key with curl
- [ ] Start backend server
- [ ] Verify database connection
- [ ] Verify Redis connection

---

## 🆘 Need Help?

### Spoonacular Issues
- Support: support@spoonacular.com
- Docs: https://spoonacular.com/food-api/docs

### Database Issues
- PostgreSQL Docs: https://www.postgresql.org/docs/
- Redis Docs: https://redis.io/documentation

### General Questions
- Check SETUP_INSTRUCTIONS.md
- Check HOW_TO_GET_API_KEY.md
- Review project documentation

---

## 🎯 Recommendation for Getting Started

**Start with just Spoonacular:**
1. Get free Spoonacular API key (150 requests/day)
2. Set up PostgreSQL and Redis locally
3. Start development
4. Add other APIs later as needed

**This is sufficient for:**
- Complete development
- Testing all features
- Building MVP
- Initial deployment

**Add other APIs when:**
- You exceed Spoonacular free tier
- You need email functionality
- You want image uploads
- You need more recipe variety

---

That's it! You only need **Spoonacular + PostgreSQL + Redis** to get started! 🚀