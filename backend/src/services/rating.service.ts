import pool from '../config/database';
import { RecipeRating } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface CreateRatingData {
  userId: string;
  recipeId: string;
  rating: number;
  notes?: string;
}

interface UpdateRatingData {
  rating?: number;
  notes?: string;
}

export class RatingService {
  /**
   * Create or update a recipe rating
   */
  async rateRecipe(data: CreateRatingData): Promise<RecipeRating> {
    const { userId, recipeId, rating, notes } = data;

    // Check if user already rated this recipe
    const existingQuery = `
      SELECT id FROM recipe_ratings
      WHERE user_id = $1 AND recipe_id = $2
    `;
    const existing = await pool.query(existingQuery, [userId, recipeId]);

    if (existing.rows.length > 0) {
      // Update existing rating
      return this.updateRating(existing.rows[0].id, userId, { rating, notes });
    }

    // Create new rating
    const id = uuidv4();
    const query = `
      INSERT INTO recipe_ratings (id, user_id, recipe_id, rating, notes)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await pool.query(query, [id, userId, recipeId, rating, notes]);

    return this.mapToRecipeRating(result.rows[0]);
  }

  /**
   * Get user's rating for a recipe
   */
  async getUserRating(userId: string, recipeId: string): Promise<RecipeRating | null> {
    const query = `
      SELECT * FROM recipe_ratings
      WHERE user_id = $1 AND recipe_id = $2
    `;

    const result = await pool.query(query, [userId, recipeId]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToRecipeRating(result.rows[0]);
  }

  /**
   * Get all ratings by a user
   */
  async getUserRatings(userId: string, limit: number = 50, offset: number = 0): Promise<RecipeRating[]> {
    const query = `
      SELECT * FROM recipe_ratings
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [userId, limit, offset]);

    return result.rows.map(row => this.mapToRecipeRating(row));
  }

  /**
   * Get all ratings for a recipe
   */
  async getRecipeRatings(recipeId: string): Promise<RecipeRating[]> {
    const query = `
      SELECT * FROM recipe_ratings
      WHERE recipe_id = $1
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [recipeId]);

    return result.rows.map(row => this.mapToRecipeRating(row));
  }

  /**
   * Get average rating for a recipe
   */
  async getAverageRating(recipeId: string): Promise<{ average: number; count: number }> {
    const query = `
      SELECT 
        COALESCE(AVG(rating), 0) as average,
        COUNT(*) as count
      FROM recipe_ratings
      WHERE recipe_id = $1
    `;

    const result = await pool.query(query, [recipeId]);

    return {
      average: parseFloat(result.rows[0].average),
      count: parseInt(result.rows[0].count)
    };
  }

  /**
   * Update a rating
   */
  async updateRating(ratingId: string, userId: string, data: UpdateRatingData): Promise<RecipeRating> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.rating !== undefined) {
      updates.push(`rating = $${paramCount}`);
      values.push(data.rating);
      paramCount++;
    }

    if (data.notes !== undefined) {
      updates.push(`notes = $${paramCount}`);
      values.push(data.notes);
      paramCount++;
    }

    if (updates.length === 0) {
      // No updates, just return existing
      const query = `SELECT * FROM recipe_ratings WHERE id = $1 AND user_id = $2`;
      const result = await pool.query(query, [ratingId, userId]);
      return this.mapToRecipeRating(result.rows[0]);
    }

    values.push(ratingId, userId);

    const query = `
      UPDATE recipe_ratings
      SET ${updates.join(', ')}
      WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new Error('Rating not found');
    }

    return this.mapToRecipeRating(result.rows[0]);
  }

  /**
   * Delete a rating
   */
  async deleteRating(ratingId: string, userId: string): Promise<boolean> {
    const query = `
      DELETE FROM recipe_ratings
      WHERE id = $1 AND user_id = $2
    `;

    const result = await pool.query(query, [ratingId, userId]);

    return result.rowCount > 0;
  }

  /**
   * Get user's favorite recipes (rated 4 or 5 stars)
   */
  async getFavoriteRecipes(userId: string, limit: number = 20): Promise<RecipeRating[]> {
    const query = `
      SELECT * FROM recipe_ratings
      WHERE user_id = $1 AND rating >= 4
      ORDER BY rating DESC, created_at DESC
      LIMIT $2
    `;

    const result = await pool.query(query, [userId, limit]);

    return result.rows.map(row => this.mapToRecipeRating(row));
  }

  /**
   * Get recipe statistics
   */
  async getRecipeStats(recipeId: string): Promise<{
    averageRating: number;
    totalRatings: number;
    ratingDistribution: { [key: number]: number };
  }> {
    const avgQuery = `
      SELECT 
        COALESCE(AVG(rating), 0) as average,
        COUNT(*) as count
      FROM recipe_ratings
      WHERE recipe_id = $1
    `;

    const distQuery = `
      SELECT rating, COUNT(*) as count
      FROM recipe_ratings
      WHERE recipe_id = $1
      GROUP BY rating
      ORDER BY rating DESC
    `;

    const [avgResult, distResult] = await Promise.all([
      pool.query(avgQuery, [recipeId]),
      pool.query(distQuery, [recipeId])
    ]);

    const distribution: { [key: number]: number } = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0
    };

    distResult.rows.forEach(row => {
      distribution[row.rating] = parseInt(row.count);
    });

    return {
      averageRating: parseFloat(avgResult.rows[0].average),
      totalRatings: parseInt(avgResult.rows[0].count),
      ratingDistribution: distribution
    };
  }

  /**
   * Map database row to RecipeRating
   */
  private mapToRecipeRating(row: any): RecipeRating {
    return {
      id: row.id,
      user_id: row.user_id,
      recipe_id: row.recipe_id,
      rating: row.rating,
      notes: row.notes,
      created_at: row.created_at
    };
  }
}

export const ratingService = new RatingService();

// Made with Bob
