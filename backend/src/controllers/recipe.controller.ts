import { Request, Response } from 'express';
import { recipeService } from '../services/recipe.service';
import { z } from 'zod';

// Validation schemas
const searchRecipesSchema = z.object({
  protein: z.string().optional(),
  maxReadyTime: z.number().min(10).max(60).optional(),
  cuisine: z.string().optional(),
  diet: z.string().optional(),
  excludeIngredients: z.string().optional(),
  number: z.number().min(1).max(50).optional(),
  offset: z.number().min(0).optional()
});

const searchByIngredientsSchema = z.object({
  ingredients: z.array(z.string()).min(1),
  number: z.number().min(1).max(50).optional()
});

const getRandomRecipesSchema = z.object({
  tags: z.string().optional(),
  number: z.number().min(1).max(10).optional()
});

export class RecipeController {
  /**
   * Search recipes by protein and filters
   * GET /api/v1/recipes/search
   */
  async searchRecipes(req: Request, res: Response): Promise<void> {
    try {
      // Parse and validate query parameters
      const params = {
        protein: req.query.protein as string,
        maxReadyTime: req.query.maxReadyTime ? parseInt(req.query.maxReadyTime as string) : undefined,
        cuisine: req.query.cuisine as string,
        diet: req.query.diet as string,
        excludeIngredients: req.query.excludeIngredients as string,
        number: req.query.number ? parseInt(req.query.number as string) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string) : undefined
      };

      const validated = searchRecipesSchema.parse(params);

      const recipes = await recipeService.searchRecipes(validated);

      res.json({
        success: true,
        data: recipes,
        count: recipes.length
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Invalid parameters',
          details: error.errors
        });
        return;
      }

      console.error('Error searching recipes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to search recipes'
      });
    }
  }

  /**
   * Get recipe by ID
   * GET /api/v1/recipes/:id
   */
  async getRecipeById(req: Request, res: Response): Promise<void> {
    try {
      const recipeId = parseInt(req.params.id);

      if (isNaN(recipeId)) {
        res.status(400).json({
          success: false,
          error: 'Invalid recipe ID'
        });
        return;
      }

      const recipe = await recipeService.getRecipeById(recipeId);

      if (!recipe) {
        res.status(404).json({
          success: false,
          error: 'Recipe not found'
        });
        return;
      }

      res.json({
        success: true,
        data: recipe
      });
    } catch (error: any) {
      console.error('Error fetching recipe:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch recipe'
      });
    }
  }

  /**
   * Get random recipes
   * GET /api/v1/recipes/random
   */
  async getRandomRecipes(req: Request, res: Response): Promise<void> {
    try {
      const params = {
        tags: req.query.tags as string,
        number: req.query.number ? parseInt(req.query.number as string) : undefined
      };

      const validated = getRandomRecipesSchema.parse(params);

      const recipes = await recipeService.getRandomRecipes(
        validated.tags,
        validated.number
      );

      res.json({
        success: true,
        data: recipes,
        count: recipes.length
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Invalid parameters',
          details: error.errors
        });
        return;
      }

      console.error('Error fetching random recipes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch random recipes'
      });
    }
  }

  /**
   * Search recipes by ingredients
   * POST /api/v1/recipes/search-by-ingredients
   */
  async searchByIngredients(req: Request, res: Response): Promise<void> {
    try {
      const validated = searchByIngredientsSchema.parse(req.body);

      const recipes = await recipeService.searchByIngredients(
        validated.ingredients,
        validated.number
      );

      res.json({
        success: true,
        data: recipes,
        count: recipes.length
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Invalid request body',
          details: error.errors
        });
        return;
      }

      console.error('Error searching by ingredients:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to search recipes by ingredients'
      });
    }
  }

  /**
   * Get popular proteins
   * GET /api/v1/recipes/proteins
   */
  async getPopularProteins(req: Request, res: Response): Promise<void> {
    try {
      const proteins = [
        { id: 'chicken', name: 'Chicken', icon: '🐔' },
        { id: 'beef', name: 'Beef', icon: '🥩' },
        { id: 'pork', name: 'Pork', icon: '🐷' },
        { id: 'fish', name: 'Fish', icon: '🐟' },
        { id: 'salmon', name: 'Salmon', icon: '🐠' },
        { id: 'shrimp', name: 'Shrimp', icon: '🦐' },
        { id: 'turkey', name: 'Turkey', icon: '🦃' },
        { id: 'lamb', name: 'Lamb', icon: '🐑' },
        { id: 'tofu', name: 'Tofu', icon: '🥡' },
        { id: 'eggs', name: 'Eggs', icon: '🥚' }
      ];

      res.json({
        success: true,
        data: proteins
      });
    } catch (error: any) {
      console.error('Error fetching proteins:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch proteins'
      });
    }
  }

  /**
   * Get available cuisines
   * GET /api/v1/recipes/cuisines
   */
  async getCuisines(req: Request, res: Response): Promise<void> {
    try {
      const cuisines = [
        'Italian',
        'Mexican',
        'Chinese',
        'Japanese',
        'Indian',
        'Thai',
        'French',
        'Mediterranean',
        'American',
        'Greek',
        'Spanish',
        'Middle Eastern',
        'Korean',
        'Vietnamese',
        'Scandinavian'
      ];

      res.json({
        success: true,
        data: cuisines
      });
    } catch (error: any) {
      console.error('Error fetching cuisines:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch cuisines'
      });
    }
  }

  /**
   * Get dietary options
   * GET /api/v1/recipes/diets
   */
  async getDiets(req: Request, res: Response): Promise<void> {
    try {
      const diets = [
        { id: 'vegetarian', name: 'Vegetarian' },
        { id: 'vegan', name: 'Vegan' },
        { id: 'gluten-free', name: 'Gluten Free' },
        { id: 'dairy-free', name: 'Dairy Free' },
        { id: 'ketogenic', name: 'Keto' },
        { id: 'paleo', name: 'Paleo' },
        { id: 'pescatarian', name: 'Pescatarian' },
        { id: 'whole30', name: 'Whole30' }
      ];

      res.json({
        success: true,
        data: diets
      });
    } catch (error: any) {
      console.error('Error fetching diets:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch diets'
      });
    }
  }
}

export const recipeController = new RecipeController();

// Made with Bob
