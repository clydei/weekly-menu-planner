import { Router } from 'express';
import { ratingController } from '../controllers/rating.controller';
import { authenticateToken, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

/**
 * Rating Routes
 * Base path: /api/v1/ratings
 */

// Create/update rating (requires auth)
router.post('/', authenticateToken, ratingController.rateRecipe.bind(ratingController));

// Get user's ratings (requires auth)
router.get('/user', authenticateToken, ratingController.getUserRatings.bind(ratingController));
router.get('/favorites', authenticateToken, ratingController.getFavorites.bind(ratingController));

// Get recipe ratings (public or with optional auth)
router.get('/recipe/:recipeId', optionalAuth, ratingController.getRecipeRatings.bind(ratingController));
router.get('/recipe/:recipeId/average', optionalAuth, ratingController.getAverageRating.bind(ratingController));
router.get('/recipe/:recipeId/stats', optionalAuth, ratingController.getRecipeStats.bind(ratingController));
router.get('/recipe/:recipeId/user', authenticateToken, ratingController.getUserRating.bind(ratingController));

// Update/delete rating (requires auth)
router.put('/:id', authenticateToken, ratingController.updateRating.bind(ratingController));
router.delete('/:id', authenticateToken, ratingController.deleteRating.bind(ratingController));

export default router;

// Made with Bob
