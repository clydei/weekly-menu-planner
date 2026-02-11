# Recipe API Integration Guide

## Overview
This document provides detailed information about integrating external recipe APIs into the Weekly Menu Planner application, with a focus on filtering recipes by preparation time and ensuring ingredient availability in Danish grocery stores.

---

## Primary API: Spoonacular

### API Overview
- **Website**: https://spoonacular.com/food-api
- **Pricing**: Free tier (150 requests/day), Paid plans available
- **Documentation**: https://spoonacular.com/food-api/docs
- **Best For**: Comprehensive recipe data, ingredient search, nutrition info

### Getting Started

#### 1. Register for API Key
```bash
# Visit: https://spoonacular.com/food-api/console
# Sign up for a free account
# Get your API key from the dashboard
```

#### 2. API Key Setup
```typescript
// backend/.env
SPOONACULAR_API_KEY=your_api_key_here
SPOONACULAR_BASE_URL=https://api.spoonacular.com
```

### Key Endpoints

#### Recipe Search
```typescript
GET /recipes/complexSearch

// Parameters
{
  query: string,              // Search term
  cuisine: string,            // e.g., "italian", "mexican"
  diet: string,               // e.g., "vegetarian", "vegan"
  intolerances: string,       // e.g., "gluten,dairy"
  includeIngredients: string, // e.g., "chicken,tomato"
  type: string,               // "main course", "side dish", etc.
  maxReadyTime: number,       // Maximum time in minutes (30 or 45)
  addRecipeInformation: boolean, // Include detailed info
  fillIngredients: boolean,   // Include ingredient list
  number: number,             // Results per page (max 100)
  offset: number              // Pagination offset
}

// Example Request
const response = await axios.get(
  'https://api.spoonacular.com/recipes/complexSearch',
  {
    params: {
      apiKey: process.env.SPOONACULAR_API_KEY,
      query: 'chicken',
      type: 'main course',
      maxReadyTime: 45,
      addRecipeInformation: true,
      fillIngredients: true,
      number: 20
    }
  }
);
```

#### Recipe Details
```typescript
GET /recipes/{id}/information

// Parameters
{
  includeNutrition: boolean  // Include nutrition data
}

// Example Request
const response = await axios.get(
  `https://api.spoonacular.com/recipes/${recipeId}/information`,
  {
    params: {
      apiKey: process.env.SPOONACULAR_API_KEY,
      includeNutrition: true
    }
  }
);
```

#### Search by Ingredients
```typescript
GET /recipes/findByIngredients

// Parameters
{
  ingredients: string,  // Comma-separated list
  number: number,       // Results to return
  ranking: number,      // 1 = maximize used ingredients, 2 = minimize missing
  ignorePantry: boolean // Ignore pantry items
}

// Example Request
const response = await axios.get(
  'https://api.spoonacular.com/recipes/findByIngredients',
  {
    params: {
      apiKey: process.env.SPOONACULAR_API_KEY,
      ingredients: 'chicken,tomato,onion',
      number: 10,
      ranking: 1
    }
  }
);
```

### Response Structure

#### Search Response
```typescript
interface SpoonacularSearchResponse {
  results: Array<{
    id: number;
    title: string;
    image: string;
    imageType: string;
    readyInMinutes: number;
    servings: number;
    sourceUrl: string;
    summary: string;
    cuisines: string[];
    dishTypes: string[];
    diets: string[];
    occasions: string[];
    analyzedInstructions: Array<{
      name: string;
      steps: Array<{
        number: number;
        step: string;
        ingredients: Array<{
          id: number;
          name: string;
          image: string;
        }>;
        equipment: Array<{
          id: number;
          name: string;
          image: string;
        }>;
      }>;
    }>;
    extendedIngredients: Array<{
      id: number;
      aisle: string;
      image: string;
      name: string;
      amount: number;
      unit: string;
      original: string;
      originalName: string;
    }>;
  }>;
  offset: number;
  number: number;
  totalResults: number;
}
```

### Implementation Example

```typescript
// services/spoonacular.service.ts
import axios from 'axios';
import { Recipe, SearchParams } from '../types';

export class SpoonacularService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.SPOONACULAR_API_KEY!;
    this.baseUrl = process.env.SPOONACULAR_BASE_URL!;
  }

  async searchRecipes(params: SearchParams): Promise<Recipe[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/recipes/complexSearch`, {
        params: {
          apiKey: this.apiKey,
          query: params.query,
          type: 'main course',
          maxReadyTime: params.maxTime || 45,
          includeIngredients: params.protein,
          addRecipeInformation: true,
          fillIngredients: true,
          number: params.limit || 20,
          offset: params.offset || 0
        }
      });

      return response.data.results.map(this.normalizeRecipe);
    } catch (error) {
      console.error('Spoonacular API error:', error);
      throw new Error('Failed to fetch recipes');
    }
  }

  async getRecipeDetails(id: string): Promise<Recipe> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/recipes/${id}/information`,
        {
          params: {
            apiKey: this.apiKey,
            includeNutrition: true
          }
        }
      );

      return this.normalizeRecipe(response.data);
    } catch (error) {
      console.error('Spoonacular API error:', error);
      throw new Error('Failed to fetch recipe details');
    }
  }

  private normalizeRecipe(data: any): Recipe {
    return {
      id: data.id.toString(),
      externalId: data.id.toString(),
      source: 'spoonacular',
      title: data.title,
      description: data.summary?.replace(/<[^>]*>/g, ''), // Strip HTML
      prepTime: data.preparationMinutes || 0,
      cookTime: data.cookingMinutes || 0,
      totalTime: data.readyInMinutes,
      servings: data.servings,
      difficulty: this.calculateDifficulty(data.readyInMinutes),
      imageUrl: data.image,
      sourceUrl: data.sourceUrl,
      ingredients: data.extendedIngredients?.map((ing: any) => ({
        name: ing.name,
        amount: ing.amount,
        unit: ing.unit,
        original: ing.original
      })) || [],
      instructions: this.extractInstructions(data.analyzedInstructions),
      nutrition: data.nutrition ? {
        calories: this.findNutrient(data.nutrition.nutrients, 'Calories'),
        protein: this.findNutrient(data.nutrition.nutrients, 'Protein'),
        carbs: this.findNutrient(data.nutrition.nutrients, 'Carbohydrates'),
        fat: this.findNutrient(data.nutrition.nutrients, 'Fat')
      } : null,
      tags: [...(data.cuisines || []), ...(data.dishTypes || [])],
      mainProtein: this.detectMainProtein(data.extendedIngredients),
      cuisine: data.cuisines?.[0] || null
    };
  }

  private extractInstructions(analyzedInstructions: any[]): string[] {
    if (!analyzedInstructions || analyzedInstructions.length === 0) {
      return [];
    }

    return analyzedInstructions[0].steps.map((step: any) => step.step);
  }

  private calculateDifficulty(totalTime: number): string {
    if (totalTime <= 20) return 'easy';
    if (totalTime <= 35) return 'medium';
    return 'hard';
  }

  private detectMainProtein(ingredients: any[]): string | null {
    const proteinKeywords = {
      chicken: ['chicken', 'poultry'],
      beef: ['beef', 'steak', 'ground beef'],
      pork: ['pork', 'bacon', 'ham'],
      fish: ['fish', 'salmon', 'tuna', 'cod'],
      vegetable: ['tofu', 'beans', 'lentils']
    };

    for (const [protein, keywords] of Object.entries(proteinKeywords)) {
      for (const ingredient of ingredients) {
        if (keywords.some(kw => ingredient.name.toLowerCase().includes(kw))) {
          return protein;
        }
      }
    }

    return null;
  }

  private findNutrient(nutrients: any[], name: string): number {
    const nutrient = nutrients.find((n: any) => n.name === name);
    return nutrient ? nutrient.amount : 0;
  }
}
```

---

## Secondary API: Edamam

### API Overview
- **Website**: https://www.edamam.com/
- **Pricing**: Free tier (5,000 requests/month), Paid plans available
- **Documentation**: https://developer.edamam.com/edamam-docs-recipe-api
- **Best For**: Backup API, nutrition analysis

### Getting Started

```typescript
// backend/.env
EDAMAM_APP_ID=your_app_id_here
EDAMAM_APP_KEY=your_app_key_here
EDAMAM_BASE_URL=https://api.edamam.com
```

### Key Endpoint

```typescript
GET /api/recipes/v2

// Parameters
{
  type: 'public',
  q: string,              // Search query
  app_id: string,
  app_key: string,
  mealType: 'Dinner',
  time: '1-45',           // Time range in minutes
  cuisineType: string[],
  dishType: 'Main course'
}

// Example Implementation
async searchRecipesEdamam(params: SearchParams): Promise<Recipe[]> {
  const response = await axios.get(`${this.edamamBaseUrl}/api/recipes/v2`, {
    params: {
      type: 'public',
      q: params.query,
      app_id: process.env.EDAMAM_APP_ID,
      app_key: process.env.EDAMAM_APP_KEY,
      mealType: 'Dinner',
      time: `1-${params.maxTime || 45}`,
      dishType: 'Main course'
    }
  });

  return response.data.hits.map((hit: any) => this.normalizeEdamamRecipe(hit.recipe));
}
```

---

## Tertiary API: TheMealDB

### API Overview
- **Website**: https://www.themealdb.com/
- **Pricing**: Free (limited), Patreon for full access
- **Documentation**: https://www.themealdb.com/api.php
- **Best For**: Free alternative, simple recipes

### Key Endpoints

```typescript
// Search by ingredient
GET /api/json/v1/1/filter.php?i={ingredient}

// Get recipe details
GET /api/json/v1/1/lookup.php?i={id}

// Example Implementation
async searchRecipesMealDB(ingredient: string): Promise<Recipe[]> {
  const response = await axios.get(
    `https://www.themealdb.com/api/json/v1/1/filter.php`,
    { params: { i: ingredient } }
  );

  const recipes = await Promise.all(
    response.data.meals.map(async (meal: any) => {
      const details = await this.getMealDBDetails(meal.idMeal);
      return this.normalizeMealDBRecipe(details);
    })
  );

  return recipes.filter(r => r.totalTime <= 45);
}
```

---

## Danish Ingredient Validation

### Common Danish Grocery Items List

```typescript
// data/danish-ingredients.ts
export const danishGroceryItems = {
  proteins: [
    'kylling', 'chicken', 'høne',
    'oksekød', 'beef', 'kalvekød',
    'svinekød', 'pork', 'bacon',
    'laks', 'salmon', 'torsk', 'cod',
    'rejer', 'shrimp', 'muslinger'
  ],
  vegetables: [
    'løg', 'onion', 'hvidløg', 'garlic',
    'tomat', 'tomato', 'agurk', 'cucumber',
    'peberfrugt', 'bell pepper', 'paprika',
    'gulerod', 'carrot', 'kartoffel', 'potato',
    'broccoli', 'blomkål', 'cauliflower',
    'salat', 'lettuce', 'spinat', 'spinach'
  ],
  dairy: [
    'mælk', 'milk', 'fløde', 'cream',
    'smør', 'butter', 'ost', 'cheese',
    'yoghurt', 'yogurt', 'skyr'
  ],
  pantry: [
    'mel', 'flour', 'sukker', 'sugar',
    'salt', 'peber', 'pepper',
    'olie', 'oil', 'eddike', 'vinegar',
    'pasta', 'ris', 'rice'
  ],
  herbs: [
    'persille', 'parsley', 'timian', 'thyme',
    'rosmarin', 'rosemary', 'basilikum', 'basil',
    'oregano', 'dild', 'dill'
  ]
};

// Ingredient validation service
export class IngredientValidator {
  private danishItems: Set<string>;

  constructor() {
    this.danishItems = new Set(
      Object.values(danishGroceryItems).flat().map(i => i.toLowerCase())
    );
  }

  validateIngredients(ingredients: string[]): {
    available: string[];
    unavailable: string[];
    availabilityScore: number;
  } {
    const available: string[] = [];
    const unavailable: string[] = [];

    for (const ingredient of ingredients) {
      const normalized = ingredient.toLowerCase();
      const isAvailable = this.danishItems.has(normalized) ||
                         Array.from(this.danishItems).some(item =>
                           normalized.includes(item) || item.includes(normalized)
                         );

      if (isAvailable) {
        available.push(ingredient);
      } else {
        unavailable.push(ingredient);
      }
    }

    const availabilityScore = (available.length / ingredients.length) * 100;

    return { available, unavailable, availabilityScore };
  }

  suggestSubstitutions(ingredient: string): string[] {
    const substitutions: Record<string, string[]> = {
      'cilantro': ['persille', 'parsley'],
      'heavy cream': ['fløde', 'cream'],
      'scallions': ['forårsløg', 'spring onions'],
      'zucchini': ['squash', 'courgette'],
      'eggplant': ['aubergine'],
      'arugula': ['rucola']
    };

    return substitutions[ingredient.toLowerCase()] || [];
  }
}
```

---

## Caching Strategy

### Redis Caching Implementation

```typescript
// services/cache.service.ts
import Redis from 'ioredis';

export class CacheService {
  private redis: Redis;
  private defaultTTL = 3600; // 1 hour

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST,
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD
    });
  }

  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  async set(key: string, value: any, ttl: number = this.defaultTTL): Promise<void> {
    await this.redis.setex(key, ttl, JSON.stringify(value));
  }

  async delete(key: string): Promise<void> {
    await this.redis.del(key);
  }

  generateKey(prefix: string, params: any): string {
    const paramString = Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}`)
      .join('|');
    return `${prefix}:${paramString}`;
  }
}

// Usage in recipe service
async searchRecipes(params: SearchParams): Promise<Recipe[]> {
  const cacheKey = this.cache.generateKey('recipes:search', params);
  
  // Try cache first
  const cached = await this.cache.get<Recipe[]>(cacheKey);
  if (cached) {
    return cached;
  }

  // Fetch from API
  const recipes = await this.spoonacular.searchRecipes(params);
  
  // Cache for 1 hour
  await this.cache.set(cacheKey, recipes, 3600);
  
  return recipes;
}
```

---

## Rate Limiting

### Implementation

```typescript
// middleware/rate-limit.middleware.ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT || '6379')
});

export const apiLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:api:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.'
});

export const searchLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:search:'
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 20, // Limit each IP to 20 search requests per minute
  message: 'Too many search requests, please slow down.'
});
```

---

## Error Handling

### Retry Logic with Exponential Backoff

```typescript
// utils/retry.ts
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      const delay = baseDelay * Math.pow(2, i);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw new Error('Max retries exceeded');
}

// Usage
const recipes = await retryWithBackoff(
  () => spoonacularService.searchRecipes(params),
  3,
  1000
);
```

---

## Testing

### Mock API Responses

```typescript
// tests/mocks/spoonacular.mock.ts
export const mockSpoonacularResponse = {
  results: [
    {
      id: 12345,
      title: 'Chicken Tikka Masala',
      image: 'https://example.com/image.jpg',
      readyInMinutes: 35,
      servings: 4,
      sourceUrl: 'https://example.com/recipe',
      summary: 'Delicious Indian chicken dish',
      cuisines: ['Indian'],
      dishTypes: ['main course'],
      extendedIngredients: [
        {
          id: 1,
          name: 'chicken breast',
          amount: 500,
          unit: 'g',
          original: '500g chicken breast'
        }
      ],
      analyzedInstructions: [
        {
          steps: [
            { number: 1, step: 'Marinate chicken' },
            { number: 2, step: 'Cook in pan' }
          ]
        }
      ]
    }
  ],
  totalResults: 1
};
```

---

## Best Practices

1. **Always cache API responses** to reduce costs and improve performance
2. **Implement rate limiting** to prevent abuse
3. **Use retry logic** for transient failures
4. **Validate ingredients** against Danish availability
5. **Normalize data** from different APIs to a common format
6. **Monitor API usage** to stay within limits
7. **Have fallback APIs** in case primary fails
8. **Log all API errors** for debugging
9. **Test with mock data** during development
10. **Document all API integrations** thoroughly

---

## Monitoring & Analytics

```typescript
// Track API usage
interface APIMetrics {
  endpoint: string;
  responseTime: number;
  statusCode: number;
  cached: boolean;
  timestamp: Date;
}

// Log metrics
logger.info('API Request', {
  service: 'spoonacular',
  endpoint: '/recipes/complexSearch',
  responseTime: 245,
  cached: false,
  resultsCount: 20
});
```

This comprehensive guide should help you successfully integrate recipe APIs into your Weekly Menu Planner application!