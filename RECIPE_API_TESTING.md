# Recipe API Testing Guide

This guide provides instructions for testing the Recipe API integration with Spoonacular.

## Prerequisites

1. **Spoonacular API Key**: You must have a valid API key in your `.env` file
   ```
   SPOONACULAR_API_KEY=your_api_key_here
   ```

2. **Running Services**:
   - PostgreSQL database running
   - Redis server running
   - Backend server running (`npm run dev` in backend directory)

## API Endpoints

### 1. Search Recipes by Protein

Search for recipes based on protein type and other filters.

**Endpoint**: `GET /api/v1/recipes/search`

**Query Parameters**:
- `protein` (optional): Main protein (e.g., chicken, beef, fish)
- `maxReadyTime` (optional): Maximum preparation time in minutes (10-60)
- `cuisine` (optional): Cuisine type (e.g., Italian, Mexican)
- `diet` (optional): Dietary restriction (e.g., vegetarian, vegan)
- `excludeIngredients` (optional): Comma-separated ingredients to exclude
- `number` (optional): Number of results (1-50, default: 10)
- `offset` (optional): Pagination offset (default: 0)

**Example Requests**:

```bash
# Search for chicken recipes
curl "http://localhost:3001/api/v1/recipes/search?protein=chicken&maxReadyTime=45&number=5"

# Search for vegetarian Italian recipes
curl "http://localhost:3001/api/v1/recipes/search?cuisine=Italian&diet=vegetarian&number=10"

# Search for quick beef recipes
curl "http://localhost:3001/api/v1/recipes/search?protein=beef&maxReadyTime=30"
```

**Expected Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "spoonacular-12345",
      "external_id": "12345",
      "source": "spoonacular",
      "title": "Chicken Parmesan",
      "description": "Delicious Italian chicken dish...",
      "image_url": "https://...",
      "prep_time": 30,
      "cook_time": null,
      "total_time": 30,
      "servings": 4,
      "difficulty": "medium",
      "ingredients": [...],
      "instructions": [...],
      "nutrition": {...},
      "tags": ["Italian", "Main Course"],
      "main_protein": null,
      "cuisine": "Italian",
      "source_url": "https://...",
      "created_at": "2026-02-10T...",
      "updated_at": "2026-02-10T..."
    }
  ],
  "count": 5
}
```

### 2. Get Recipe by ID

Get detailed information about a specific recipe.

**Endpoint**: `GET /api/v1/recipes/:id`

**Example Request**:
```bash
curl "http://localhost:3001/api/v1/recipes/715538"
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "id": "spoonacular-715538",
    "title": "Bruschetta Style Pork & Pasta",
    "description": "...",
    "ingredients": [...],
    "instructions": [...],
    "nutrition": {...}
  }
}
```

### 3. Get Random Recipes

Get random recipes, optionally filtered by tags.

**Endpoint**: `GET /api/v1/recipes/random`

**Query Parameters**:
- `tags` (optional): Comma-separated tags (e.g., "vegetarian,dessert")
- `number` (optional): Number of recipes (1-10, default: 5)

**Example Requests**:
```bash
# Get 5 random recipes
curl "http://localhost:3001/api/v1/recipes/random"

# Get 3 random vegetarian recipes
curl "http://localhost:3001/api/v1/recipes/random?tags=vegetarian&number=3"
```

### 4. Search by Ingredients

Find recipes based on ingredients you have.

**Endpoint**: `POST /api/v1/recipes/search-by-ingredients`

**Request Body**:
```json
{
  "ingredients": ["chicken", "tomato", "garlic"],
  "number": 10
}
```

**Example Request**:
```bash
curl -X POST "http://localhost:3001/api/v1/recipes/search-by-ingredients" \
  -H "Content-Type: application/json" \
  -d '{
    "ingredients": ["chicken", "tomato", "garlic", "pasta"],
    "number": 5
  }'
```

### 5. Get Popular Proteins

Get a list of popular protein options.

**Endpoint**: `GET /api/v1/recipes/proteins`

**Example Request**:
```bash
curl "http://localhost:3001/api/v1/recipes/proteins"
```

**Expected Response**:
```json
{
  "success": true,
  "data": [
    { "id": "chicken", "name": "Chicken", "icon": "🐔" },
    { "id": "beef", "name": "Beef", "icon": "🥩" },
    { "id": "pork", "name": "Pork", "icon": "🐷" },
    { "id": "fish", "name": "Fish", "icon": "🐟" }
  ]
}
```

### 6. Get Available Cuisines

Get a list of available cuisine types.

**Endpoint**: `GET /api/v1/recipes/cuisines`

**Example Request**:
```bash
curl "http://localhost:3001/api/v1/recipes/cuisines"
```

### 7. Get Dietary Options

Get a list of dietary restrictions/preferences.

**Endpoint**: `GET /api/v1/recipes/diets`

**Example Request**:
```bash
curl "http://localhost:3001/api/v1/recipes/diets"
```

## Testing Scenarios

### Scenario 1: Weekly Menu Planning

1. Get popular proteins:
   ```bash
   curl "http://localhost:3001/api/v1/recipes/proteins"
   ```

2. Search for Monday's chicken recipe:
   ```bash
   curl "http://localhost:3001/api/v1/recipes/search?protein=chicken&maxReadyTime=45&number=5"
   ```

3. Search for Tuesday's fish recipe:
   ```bash
   curl "http://localhost:3001/api/v1/recipes/search?protein=fish&maxReadyTime=40&number=5"
   ```

4. Get recipe details:
   ```bash
   curl "http://localhost:3001/api/v1/recipes/[RECIPE_ID]"
   ```

### Scenario 2: Dietary Restrictions

1. Search for vegetarian recipes:
   ```bash
   curl "http://localhost:3001/api/v1/recipes/search?diet=vegetarian&maxReadyTime=45&number=10"
   ```

2. Search for gluten-free recipes:
   ```bash
   curl "http://localhost:3001/api/v1/recipes/search?diet=gluten-free&protein=chicken&number=10"
   ```

### Scenario 3: Quick Meals

Search for recipes under 30 minutes:
```bash
curl "http://localhost:3001/api/v1/recipes/search?maxReadyTime=30&number=10"
```

### Scenario 4: Ingredient-Based Search

Find recipes with ingredients you have:
```bash
curl -X POST "http://localhost:3001/api/v1/recipes/search-by-ingredients" \
  -H "Content-Type: application/json" \
  -d '{
    "ingredients": ["chicken", "rice", "broccoli"],
    "number": 5
  }'
```

## Caching Behavior

The Recipe API uses Redis caching to improve performance and reduce API calls:

- **Cache Duration**: 1 hour (3600 seconds) for most endpoints
- **Random Recipes**: 30 minutes cache
- **Cache Keys**: Based on search parameters

### Testing Cache

1. First request (hits Spoonacular API):
   ```bash
   time curl "http://localhost:3001/api/v1/recipes/search?protein=chicken&number=5"
   ```
   Look for: `✅ Found X recipes` in server logs

2. Second request (from cache):
   ```bash
   time curl "http://localhost:3001/api/v1/recipes/search?protein=chicken&number=5"
   ```
   Look for: `📦 Returning cached recipes` in server logs
   Should be significantly faster!

## Danish Ingredient Filtering

The API automatically filters recipes to ensure they use ingredients commonly available in Danish grocery stores.

**Common Danish Ingredients Include**:
- Proteins: chicken, beef, pork, fish, salmon, cod, shrimp
- Vegetables: potato, carrot, onion, garlic, tomato, cucumber, broccoli, cauliflower
- Staples: pasta, rice, bread, egg, milk, cheese, butter, flour

Recipes must have at least 60% of their ingredients from the common list to be included in results.

## Error Handling

### Invalid Parameters
```bash
curl "http://localhost:3001/api/v1/recipes/search?maxReadyTime=999"
```
Response:
```json
{
  "success": false,
  "error": "Invalid parameters",
  "details": [...]
}
```

### Recipe Not Found
```bash
curl "http://localhost:3001/api/v1/recipes/999999999"
```
Response:
```json
{
  "success": false,
  "error": "Recipe not found"
}
```

### API Key Issues

If you see errors about API calls failing, check:
1. Your API key is set in `.env`
2. Your API key is valid
3. You haven't exceeded your daily quota (150 requests/day on free plan)

## Monitoring API Usage

### Check Spoonacular Dashboard
Visit: https://spoonacular.com/food-api/console#Dashboard

Monitor:
- Daily request count
- Remaining quota
- API response times

### Server Logs

Watch for these log messages:
- `✅ Found X recipes` - Successful API call
- `📦 Returning cached recipes` - Cache hit
- `❌ Error searching recipes` - API error

## Performance Tips

1. **Use Caching**: Identical requests within 1 hour use cached data
2. **Limit Results**: Use `number` parameter to get only what you need
3. **Batch Requests**: Get multiple recipes in one call rather than individual requests
4. **Monitor Quota**: Track your daily API usage to avoid hitting limits

## Troubleshooting

### Problem: "Failed to search recipes"
**Solution**: Check that:
- Spoonacular API key is set in `.env`
- Redis is running
- Internet connection is available

### Problem: No recipes returned
**Solution**: 
- Try broader search criteria
- Remove dietary restrictions
- Increase `maxReadyTime`
- Check if protein name is spelled correctly

### Problem: Slow responses
**Solution**:
- First request is always slower (API call)
- Subsequent requests use cache (much faster)
- Check Redis connection
- Verify network speed

### Problem: "Recipe not found"
**Solution**:
- Verify the recipe ID is correct
- Try searching for the recipe first
- Check if the recipe exists on Spoonacular

## Next Steps

After testing the Recipe API:
1. Implement Weekly Menu CRUD operations
2. Create Shopping List generation
3. Add Recipe Rating system
4. Build frontend Recipe Search UI
5. Implement Menu Planner interface

## Support

For issues with:
- **Spoonacular API**: Check their documentation at https://spoonacular.com/food-api/docs
- **Backend errors**: Check server logs in terminal
- **Redis issues**: Verify Redis is running with `redis-cli ping`