import pool from '../config/database';
import { WeeklyMenu, MenuItem } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { recipeService } from './recipe.service';

interface CreateMenuData {
  userId: string;
  weekStartDate: Date;
  name?: string;
}

interface CreateMenuItemData {
  menuId: string;
  recipeId: string;
  dayOfWeek: number; // 0 = Monday, 6 = Sunday
  notes?: string;
}

interface UpdateMenuData {
  name?: string;
  weekStartDate?: Date;
}

export class MenuService {
  /**
   * Create a new weekly menu
   */
  async createMenu(data: CreateMenuData): Promise<WeeklyMenu> {
    const { userId, weekStartDate, name } = data;
    const id = uuidv4();

    const query = `
      INSERT INTO weekly_menus (id, user_id, week_start_date, name)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const result = await pool.query(query, [
      id,
      userId,
      weekStartDate,
      name || `Menu for ${weekStartDate.toISOString().split('T')[0]}`
    ]);

    return this.mapToWeeklyMenu(result.rows[0]);
  }

  /**
   * Get menu by ID
   */
  async getMenuById(menuId: string, userId: string): Promise<WeeklyMenu | null> {
    const query = `
      SELECT * FROM weekly_menus
      WHERE id = $1 AND user_id = $2
    `;

    const result = await pool.query(query, [menuId, userId]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToWeeklyMenu(result.rows[0]);
  }

  /**
   * Get all menus for a user
   */
  async getUserMenus(userId: string, limit: number = 10, offset: number = 0): Promise<WeeklyMenu[]> {
    const query = `
      SELECT * FROM weekly_menus
      WHERE user_id = $1
      ORDER BY week_start_date DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [userId, limit, offset]);

    return result.rows.map(row => this.mapToWeeklyMenu(row));
  }

  /**
   * Get menu for a specific week
   */
  async getMenuByWeek(userId: string, weekStartDate: Date): Promise<WeeklyMenu | null> {
    const query = `
      SELECT * FROM weekly_menus
      WHERE user_id = $1 AND week_start_date = $2
    `;

    const result = await pool.query(query, [userId, weekStartDate]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToWeeklyMenu(result.rows[0]);
  }

  /**
   * Update menu
   */
  async updateMenu(menuId: string, userId: string, data: UpdateMenuData): Promise<WeeklyMenu | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramCount}`);
      values.push(data.name);
      paramCount++;
    }

    if (data.weekStartDate !== undefined) {
      updates.push(`week_start_date = $${paramCount}`);
      values.push(data.weekStartDate);
      paramCount++;
    }

    if (updates.length === 0) {
      return this.getMenuById(menuId, userId);
    }

    updates.push(`updated_at = NOW()`);
    values.push(menuId, userId);

    const query = `
      UPDATE weekly_menus
      SET ${updates.join(', ')}
      WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToWeeklyMenu(result.rows[0]);
  }

  /**
   * Delete menu
   */
  async deleteMenu(menuId: string, userId: string): Promise<boolean> {
    const query = `
      DELETE FROM weekly_menus
      WHERE id = $1 AND user_id = $2
    `;

    const result = await pool.query(query, [menuId, userId]);

    return result.rowCount > 0;
  }

  /**
   * Add recipe to menu
   */
  async addMenuItem(data: CreateMenuItemData): Promise<MenuItem> {
    const { menuId, recipeId, dayOfWeek, notes } = data;
    const id = uuidv4();

    // First, ensure the recipe exists in our database
    // Check if recipe already exists
    const recipeCheckQuery = `SELECT id FROM recipes WHERE external_id = $1 AND source = 'spoonacular'`;
    const recipeCheck = await pool.query(recipeCheckQuery, [recipeId]);
    
    let dbRecipeId: string;
    
    if (recipeCheck.rows.length === 0) {
      // Recipe doesn't exist, fetch from Spoonacular and save it
      const recipe = await recipeService.getRecipeById(parseInt(recipeId));
      
      if (!recipe) {
        throw new Error('Recipe not found');
      }
      
      // Insert recipe into database
      const insertRecipeQuery = `
        INSERT INTO recipes (
          id, external_id, source, title, description, image_url,
          prep_time, cook_time, total_time, servings, difficulty,
          ingredients, instructions, nutrition, tags, main_protein, cuisine
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING id
      `;
      
      const newRecipeId = uuidv4();
      const recipeResult = await pool.query(insertRecipeQuery, [
        newRecipeId,
        recipe.external_id,
        recipe.source,
        recipe.title,
        recipe.description,
        recipe.image_url,
        recipe.prep_time,
        recipe.cook_time,
        recipe.total_time,
        recipe.servings,
        recipe.difficulty,
        JSON.stringify(recipe.ingredients),
        JSON.stringify(recipe.instructions),
        JSON.stringify(recipe.nutrition),
        JSON.stringify(recipe.tags),
        recipe.main_protein,
        recipe.cuisine
      ]);
      
      dbRecipeId = recipeResult.rows[0].id;
    } else {
      dbRecipeId = recipeCheck.rows[0].id;
    }

    // Check if there's already a recipe for this day
    const existingQuery = `
      SELECT id FROM menu_items
      WHERE menu_id = $1 AND day_of_week = $2
    `;
    const existing = await pool.query(existingQuery, [menuId, dayOfWeek]);

    if (existing.rows.length > 0) {
      // Update existing item
      return this.updateMenuItem(existing.rows[0].id, { recipeId: dbRecipeId, notes });
    }

    const query = `
      INSERT INTO menu_items (id, menu_id, recipe_id, day_of_week, notes)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await pool.query(query, [id, menuId, dbRecipeId, dayOfWeek, notes]);

    return this.mapToMenuItem(result.rows[0]);
  }

  /**
   * Get all items for a menu
   */
  async getMenuItems(menuId: string): Promise<MenuItem[]> {
    const query = `
      SELECT * FROM menu_items
      WHERE menu_id = $1
      ORDER BY day_of_week
    `;

    const result = await pool.query(query, [menuId]);

    return result.rows.map(row => this.mapToMenuItem(row));
  }

  /**
   * Update menu item
   */
  async updateMenuItem(itemId: string, data: { recipeId?: string; notes?: string }): Promise<MenuItem> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.recipeId !== undefined) {
      updates.push(`recipe_id = $${paramCount}`);
      values.push(data.recipeId);
      paramCount++;
    }

    if (data.notes !== undefined) {
      updates.push(`notes = $${paramCount}`);
      values.push(data.notes);
      paramCount++;
    }

    values.push(itemId);

    const query = `
      UPDATE menu_items
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    return this.mapToMenuItem(result.rows[0]);
  }

  /**
   * Remove item from menu
   */
  async removeMenuItem(itemId: string): Promise<boolean> {
    const query = `
      DELETE FROM menu_items
      WHERE id = $1
    `;

    const result = await pool.query(query, [itemId]);

    return result.rowCount > 0;
  }

  /**
   * Get menu with all items and recipe details
   */
  async getMenuWithRecipes(menuId: string, userId: string): Promise<any> {
    // Get menu
    const menu = await this.getMenuById(menuId, userId);
    if (!menu) {
      return null;
    }

    // Get menu items
    const items = await this.getMenuItems(menuId);

    // Get recipe details for each item
    const itemsWithRecipes = await Promise.all(
      items.map(async (item) => {
        const recipeQuery = `
          SELECT * FROM recipes
          WHERE id = $1
        `;
        const recipeResult = await pool.query(recipeQuery, [item.recipe_id]);
        
        return {
          ...item,
          recipe: recipeResult.rows[0] || null
        };
      })
    );

    return {
      ...menu,
      items: itemsWithRecipes
    };
  }

  /**
   * Clone menu to a new week
   */
  async cloneMenu(menuId: string, userId: string, newWeekStartDate: Date): Promise<WeeklyMenu> {
    // Get original menu
    const originalMenu = await this.getMenuById(menuId, userId);
    if (!originalMenu) {
      throw new Error('Menu not found');
    }

    // Create new menu
    const newMenu = await this.createMenu({
      userId,
      weekStartDate: newWeekStartDate,
      name: `${originalMenu.name} (Copy)`
    });

    // Get original items
    const originalItems = await this.getMenuItems(menuId);

    // Copy items to new menu
    await Promise.all(
      originalItems.map(item =>
        this.addMenuItem({
          menuId: newMenu.id,
          recipeId: item.recipe_id,
          dayOfWeek: item.day_of_week,
          notes: item.notes || undefined
        })
      )
    );

    return newMenu;
  }

  /**
   * Map database row to WeeklyMenu
   */
  private mapToWeeklyMenu(row: any): WeeklyMenu {
    return {
      id: row.id,
      user_id: row.user_id,
      week_start_date: row.week_start_date,
      name: row.name,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }

  /**
   * Map database row to MenuItem
   */
  private mapToMenuItem(row: any): MenuItem {
    return {
      id: row.id,
      menu_id: row.menu_id,
      recipe_id: row.recipe_id,
      day_of_week: row.day_of_week,
      notes: row.notes,
      created_at: row.created_at
    };
  }
}

export const menuService = new MenuService();

// Made with Bob
