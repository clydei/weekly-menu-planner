import { Request, Response } from 'express';
import { ratingService } from '../services/rating.service';
import { z } from 'zod';

// Validation schemas
const rateRecipeSchema = z.object({
  recipeId: z.string().min(1),
  rating: z.number().min(1).max(5),
  notes: z.string().optional()
});

const updateRatingSchema = z.object({
  rating: z.number().min(1).max(5).optional(),
  notes: z.string().optional()
});

export class RatingController {
  /**
   * Rate a recipe
   * POST /api/v1/ratings
   */
  async rateRecipe(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const validated = rateRecipeSchema.parse(req.body);

      const rating = await ratingService.rateRecipe({
        userId,
        recipeId: validated.recipeId,
        rating: validated.rating,
        notes: validated.notes
      });

      res.status(201).json({
        success: true,
        data: rating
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

      console.error('Error rating recipe:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to rate recipe'
      });
    }
  }

  /**
   * Get user's rating for a recipe
   * GET /api/v1/ratings/recipe/:recipeId/user
   */
  async getUserRating(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const recipeId = req.params.recipeId;
      const rating = await ratingService.getUserRating(userId, recipeId);

      if (!rating) {
        res.status(404).json({
          success: false,
          error: 'Rating not found'
        });
        return;
      }

      res.json({
        success: true,
        data: rating
      });
    } catch (error: any) {
      console.error('Error fetching user rating:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch rating'
      });
    }
  }

  /**
   * Get all user's ratings
   * GET /api/v1/ratings/user
   */
  async getUserRatings(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const ratings = await ratingService.getUserRatings(userId, limit, offset);

      res.json({
        success: true,
        data: ratings,
        count: ratings.length
      });
    } catch (error: any) {
      console.error('Error fetching user ratings:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch ratings'
      });
    }
  }

  /**
   * Get all ratings for a recipe
   * GET /api/v1/ratings/recipe/:recipeId
   */
  async getRecipeRatings(req: Request, res: Response): Promise<void> {
    try {
      const recipeId = req.params.recipeId;
      const ratings = await ratingService.getRecipeRatings(recipeId);

      res.json({
        success: true,
        data: ratings,
        count: ratings.length
      });
    } catch (error: any) {
      console.error('Error fetching recipe ratings:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch ratings'
      });
    }
  }

  /**
   * Get average rating for a recipe
   * GET /api/v1/ratings/recipe/:recipeId/average
   */
  async getAverageRating(req: Request, res: Response): Promise<void> {
    try {
      const recipeId = req.params.recipeId;
      const stats = await ratingService.getAverageRating(recipeId);

      res.json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      console.error('Error fetching average rating:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch average rating'
      });
    }
  }

  /**
   * Get recipe statistics
   * GET /api/v1/ratings/recipe/:recipeId/stats
   */
  async getRecipeStats(req: Request, res: Response): Promise<void> {
    try {
      const recipeId = req.params.recipeId;
      const stats = await ratingService.getRecipeStats(recipeId);

      res.json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      console.error('Error fetching recipe stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch recipe stats'
      });
    }
  }

  /**
   * Update a rating
   * PUT /api/v1/ratings/:id
   */
  async updateRating(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const ratingId = req.params.id;
      const validated = updateRatingSchema.parse(req.body);

      const rating = await ratingService.updateRating(ratingId, userId, validated);

      res.json({
        success: true,
        data: rating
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

      console.error('Error updating rating:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update rating'
      });
    }
  }

  /**
   * Delete a rating
   * DELETE /api/v1/ratings/:id
   */
  async deleteRating(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const ratingId = req.params.id;
      const deleted = await ratingService.deleteRating(ratingId, userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Rating not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Rating deleted successfully'
      });
    } catch (error: any) {
      console.error('Error deleting rating:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete rating'
      });
    }
  }

  /**
   * Get user's favorite recipes
   * GET /api/v1/ratings/favorites
   */
  async getFavorites(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const favorites = await ratingService.getFavoriteRecipes(userId, limit);

      res.json({
        success: true,
        data: favorites,
        count: favorites.length
      });
    } catch (error: any) {
      console.error('Error fetching favorites:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch favorites'
      });
    }
  }
}

export const ratingController = new RatingController();

// Made with Bob
