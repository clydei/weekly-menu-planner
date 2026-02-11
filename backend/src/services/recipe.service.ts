import axios from 'axios';
import redis from '../config/redis';
import { Recipe } from '../types';

const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
const SPOONACULAR_BASE_URL = 'https://api.spoonacular.com';
const CACHE_TTL = 3600; // 1 hour in seconds

// Danish grocery store common ingredients
const DANISH_COMMON_INGREDIENTS = [
  'chicken', 'beef', 'pork', 'fish', 'salmon', 'cod', 'shrimp',
  'potato', 'carrot', 'onion', 'garlic', 'tomato', 'cucumber',
  'pasta', 'rice', 'bread', 'egg', 'milk', 'cheese', 'butter',
  'flour', 'sugar', 'salt', 'pepper', 'oil', 'cream',
  'broccoli', 'cauliflower', 'bell pepper', 'mushroom', 'spinach',
  'apple', 'banana', 'orange', 'lemon', 'yogurt'
];

interface SpoonacularRecipe {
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
  instructions: string;
  extendedIngredients: Array<{
    id: number;
    name: string;
    amount: number;
    unit: string;
    original: string;
  }>;
  nutrition?: {
    nutrients: Array<{
      name: string;
      amount: number;
      unit: string;
    }>;
  };
}

interface SearchParams {
  protein?: string;
  maxReadyTime?: number;
  cuisine?: string;
  diet?: string;
  excludeIngredients?: string;
  number?: number;
  offset?: number;
}

export class RecipeService {
  /**
   * Search recipes by protein and other filters
   */
  async searchRecipes(params: SearchParams): Promise<Recipe[]> {
    const {
      protein,
      maxReadyTime = 120,
      cuisine,
      diet,
      excludeIngredients,
      number = 10,
      offset = 0
    } = params;

    // Create cache key
    const cacheKey = `recipes:search:${JSON.stringify(params)}`;

    // Check cache first
    const cached = await this.getFromCache(cacheKey);
    if (cached) {
      console.log('📦 Returning cached recipes');
      return cached;
    }

    try {
      const searchParams = {
        apiKey: SPOONACULAR_API_KEY,
        query: protein,
        maxReadyTime,
        cuisine,
        diet,
        excludeIngredients,
        number,
        offset,
        addRecipeInformation: true,
        fillIngredients: true,
        sort: 'popularity'
      };

      console.log('🔍 Searching with params:', JSON.stringify(searchParams, null, 2));

      const response = await axios.get(`${SPOONACULAR_BASE_URL}/recipes/complexSearch`, {
        params: searchParams
      });

      console.log('📊 API Response:', {
        totalResults: response.data.totalResults,
        resultsCount: response.data.results?.length || 0,
        offset: response.data.offset
      });

      const recipes = response.data.results.map((recipe: SpoonacularRecipe) =>
        this.transformSpoonacularRecipe(recipe)
      );

      // Filter recipes to ensure they use common Danish ingredients
      // Relaxed filter: at least 40% common ingredients OR at least 3 common ingredients
      const filteredRecipes = recipes.filter((recipe: Recipe) =>
        this.hasCommonDanishIngredients(recipe)
      );

      // If filtering is too strict and returns no results, return all recipes
      const finalRecipes = filteredRecipes.length > 0 ? filteredRecipes : recipes;

      // Cache the results
      await this.setCache(cacheKey, finalRecipes);

      console.log(`✅ Found ${finalRecipes.length} recipes (${recipes.length} total, ${filteredRecipes.length} after filtering)`);
      return finalRecipes;
    } catch (error: any) {
      console.error('❌ Error searching recipes:', error.message);
      throw new Error('Failed to search recipes');
    }
  }

  /**
   * Get recipe by ID with full details
   */
  async getRecipeById(recipeId: number): Promise<Recipe | null> {
    const cacheKey = `recipe:${recipeId}`;

    // Check cache first
    const cached = await this.getFromCache(cacheKey);
    if (cached) {
      console.log('📦 Returning cached recipe');
      return cached;
    }

    try {
      const response = await axios.get(
        `${SPOONACULAR_BASE_URL}/recipes/${recipeId}/information`,
        {
          params: {
            apiKey: SPOONACULAR_API_KEY,
            includeNutrition: true
          }
        }
      );

      const recipe = this.transformSpoonacularRecipe(response.data);

      // Cache the result
      await this.setCache(cacheKey, recipe);

      return recipe;
    } catch (error: any) {
      console.error(`❌ Error fetching recipe ${recipeId}:`, error.message);
      return null;
    }
  }

  /**
   * Get random recipes based on criteria
   */
  async getRandomRecipes(
    tags?: string,
    number: number = 5
  ): Promise<Recipe[]> {
    const cacheKey = `recipes:random:${tags}:${number}`;

    // Check cache first
    const cached = await this.getFromCache(cacheKey);
    if (cached) {
      console.log('📦 Returning cached random recipes');
      return cached;
    }

    try {
      const response = await axios.get(`${SPOONACULAR_BASE_URL}/recipes/random`, {
        params: {
          apiKey: SPOONACULAR_API_KEY,
          tags,
          number
        }
      });

      const recipes = response.data.recipes.map((recipe: SpoonacularRecipe) =>
        this.transformSpoonacularRecipe(recipe)
      );

      // Filter for Danish ingredients
      const filteredRecipes = recipes.filter((recipe: Recipe) =>
        this.hasCommonDanishIngredients(recipe)
      );

      // If filtering is too strict and returns no results, return all recipes
      const finalRecipes = filteredRecipes.length > 0 ? filteredRecipes : recipes;

      // Cache the results (shorter TTL for random recipes)
      await this.setCache(cacheKey, finalRecipes, 1800); // 30 minutes

      return finalRecipes;
    } catch (error: any) {
      console.error('❌ Error fetching random recipes:', error.message);
      throw new Error('Failed to fetch random recipes');
    }
  }

  /**
   * Search recipes by ingredients (what's in your fridge)
   */
  async searchByIngredients(
    ingredients: string[],
    number: number = 10
  ): Promise<Recipe[]> {
    const cacheKey = `recipes:ingredients:${ingredients.join(',')}:${number}`;

    // Check cache first
    const cached = await this.getFromCache(cacheKey);
    if (cached) {
      console.log('📦 Returning cached ingredient-based recipes');
      return cached;
    }

    try {
      const response = await axios.get(
        `${SPOONACULAR_BASE_URL}/recipes/findByIngredients`,
        {
          params: {
            apiKey: SPOONACULAR_API_KEY,
            ingredients: ingredients.join(','),
            number,
            ranking: 2, // Maximize used ingredients
            ignorePantry: false
          }
        }
      );

      // Get full recipe details for each result
      const recipeIds = response.data.map((r: any) => r.id);
      const recipes = await Promise.all(
        recipeIds.map((id: number) => this.getRecipeById(id))
      );

      const validRecipes = recipes.filter((r): r is Recipe => r !== null);

      // Cache the results
      await this.setCache(cacheKey, validRecipes);

      return validRecipes;
    } catch (error: any) {
      console.error('❌ Error searching by ingredients:', error.message);
      throw new Error('Failed to search recipes by ingredients');
    }
  }

  /**
   * Transform Spoonacular recipe to our Recipe type
   */
  private transformSpoonacularRecipe(spoonacularRecipe: SpoonacularRecipe): Recipe {
    return {
      id: `spoonacular-${spoonacularRecipe.id}`,
      external_id: spoonacularRecipe.id.toString(),
      source: 'spoonacular',
      title: spoonacularRecipe.title,
      description: this.stripHtml(spoonacularRecipe.summary),
      image_url: spoonacularRecipe.image,
      prep_time: spoonacularRecipe.readyInMinutes,
      cook_time: null,
      total_time: spoonacularRecipe.readyInMinutes,
      servings: spoonacularRecipe.servings,
      difficulty: this.calculateDifficulty(spoonacularRecipe.readyInMinutes),
      ingredients: spoonacularRecipe.extendedIngredients.map(ing => ({
        name: ing.name,
        amount: ing.amount,
        unit: ing.unit,
        original: ing.original
      })),
      instructions: this.parseInstructions(spoonacularRecipe.instructions),
      nutrition: this.extractNutrition(spoonacularRecipe.nutrition),
      tags: [...spoonacularRecipe.cuisines, ...spoonacularRecipe.diets, ...spoonacularRecipe.dishTypes],
      main_protein: null,
      cuisine: spoonacularRecipe.cuisines?.[0] || 'International',
      source_url: spoonacularRecipe.sourceUrl,
      created_at: new Date(),
      updated_at: new Date()
    };
  }

  /**
   * Check if recipe uses common Danish ingredients
   */
  private hasCommonDanishIngredients(recipe: Recipe): boolean {
    const recipeIngredients = recipe.ingredients
      .map(ing => ing.name.toLowerCase())
      .join(' ');

    // Check if at least 40% of ingredients are common in Denmark OR at least 3 common ingredients
    const commonCount = DANISH_COMMON_INGREDIENTS.filter(common =>
      recipeIngredients.includes(common.toLowerCase())
    ).length;

    const minPercentage = Math.ceil(recipe.ingredients.length * 0.4);
    return commonCount >= minPercentage || commonCount >= 3;
  }

  /**
   * Calculate difficulty based on prep time
   */
  private calculateDifficulty(prepTime: number): 'easy' | 'medium' | 'hard' {
    if (prepTime <= 20) return 'easy';
    if (prepTime <= 35) return 'medium';
    return 'hard';
  }

  /**
   * Strip HTML tags from text
   */
  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '').trim();
  }

  /**
   * Parse instructions into steps
   */
  private parseInstructions(instructions: string): string[] {
    if (!instructions) return [];

    // Remove HTML tags
    const clean = this.stripHtml(instructions);

    // Split by periods followed by capital letters or numbers
    const steps = clean
      .split(/\.(?=[A-Z0-9]|\s*$)/)
      .map(step => step.trim())
      .filter(step => step.length > 0);

    return steps;
  }

  /**
   * Extract nutrition information
   */
  private extractNutrition(nutrition?: any): any {
    if (!nutrition?.nutrients) return {};

    const nutrients = nutrition.nutrients;
    return {
      calories: nutrients.find((n: any) => n.name === 'Calories')?.amount || 0,
      protein: nutrients.find((n: any) => n.name === 'Protein')?.amount || 0,
      carbs: nutrients.find((n: any) => n.name === 'Carbohydrates')?.amount || 0,
      fat: nutrients.find((n: any) => n.name === 'Fat')?.amount || 0,
      fiber: nutrients.find((n: any) => n.name === 'Fiber')?.amount || 0
    };
  }

  /**
   * Get data from Redis cache
   */
  private async getFromCache(key: string): Promise<any> {
    try {
      const cached = await redis.get(key);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Cache read error:', error);
      return null;
    }
  }

  /**
   * Set data in Redis cache
   */
  private async setCache(key: string, data: any, ttl: number = CACHE_TTL): Promise<void> {
    try {
      await redis.setex(key, ttl, JSON.stringify(data));
    } catch (error) {
      console.error('Cache write error:', error);
    }
  }
}

export const recipeService = new RecipeService();

// Made with Bob
