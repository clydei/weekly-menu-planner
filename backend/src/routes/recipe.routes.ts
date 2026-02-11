import { Router } from 'express';
import { recipeController } from '../controllers/recipe.controller';
import { authenticateToken, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

/**
 * Recipe Routes
 * Base path: /api/v1/recipes
 */

// Public routes (no authentication required)
router.get('/search', recipeController.searchRecipes.bind(recipeController));
router.get('/random', recipeController.getRandomRecipes.bind(recipeController));
router.get('/proteins', recipeController.getPopularProteins.bind(recipeController));
router.get('/cuisines', recipeController.getCuisines.bind(recipeController));
router.get('/diets', recipeController.getDiets.bind(recipeController));
router.get('/:id', recipeController.getRecipeById.bind(recipeController));

// Routes that work with or without authentication
router.post('/search-by-ingredients', optionalAuth, recipeController.searchByIngredients.bind(recipeController));

export default router;

// Made with Bob
