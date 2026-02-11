import pool from '../config/database';
import { ShoppingList, ShoppingItem } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { menuService } from './menu.service';

interface CreateShoppingListData {
  menuId: string;
}

export class ShoppingListService {
  /**
   * Generate shopping list from menu
   */
  async generateFromMenu(menuId: string, userId: string): Promise<ShoppingList> {
    // Get menu with all recipes
    const menu = await menuService.getMenuWithRecipes(menuId, userId);
    
    if (!menu) {
      throw new Error('Menu not found');
    }

    // Aggregate ingredients from all recipes
    const ingredientMap = new Map<string, ShoppingItem>();

    for (const item of menu.items) {
      if (!item.recipe || !item.recipe.ingredients) {
        continue;
      }

      for (const ingredient of item.recipe.ingredients) {
        const key = ingredient.name.toLowerCase();
        
        if (ingredientMap.has(key)) {
          // Aggregate quantities if same unit
          const existing = ingredientMap.get(key)!;
          if (existing.unit === ingredient.unit) {
            existing.amount += ingredient.amount;
          } else {
            // Different units, keep separate
            const newKey = `${key}_${ingredient.unit}`;
            ingredientMap.set(newKey, {
              name: ingredient.name,
              amount: ingredient.amount,
              unit: ingredient.unit,
              category: this.categorizeIngredient(ingredient.name),
              checked: false
            });
          }
        } else {
          ingredientMap.set(key, {
            name: ingredient.name,
            amount: ingredient.amount,
            unit: ingredient.unit,
            category: this.categorizeIngredient(ingredient.name),
            checked: false
          });
        }
      }
    }

    // Convert map to array and sort by category
    const items = Array.from(ingredientMap.values()).sort((a, b) => {
      if (a.category === b.category) {
        return a.name.localeCompare(b.name);
      }
      return a.category.localeCompare(b.category);
    });

    // Check if shopping list already exists for this menu
    const existingQuery = `
      SELECT id FROM shopping_lists WHERE menu_id = $1
    `;
    const existing = await pool.query(existingQuery, [menuId]);

    let shoppingListId: string;

    if (existing.rows.length > 0) {
      // Update existing
      shoppingListId = existing.rows[0].id;
      const updateQuery = `
        UPDATE shopping_lists
        SET items = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      const result = await pool.query(updateQuery, [JSON.stringify(items), shoppingListId]);
      return this.mapToShoppingList(result.rows[0]);
    } else {
      // Create new
      shoppingListId = uuidv4();
      const insertQuery = `
        INSERT INTO shopping_lists (id, menu_id, items)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      const result = await pool.query(insertQuery, [shoppingListId, menuId, JSON.stringify(items)]);
      return this.mapToShoppingList(result.rows[0]);
    }
  }

  /**
   * Get shopping list by menu ID
   */
  async getByMenuId(menuId: string, userId: string): Promise<ShoppingList | null> {
    // Verify menu belongs to user
    const menu = await menuService.getMenuById(menuId, userId);
    if (!menu) {
      return null;
    }

    const query = `
      SELECT * FROM shopping_lists WHERE menu_id = $1
    `;
    const result = await pool.query(query, [menuId]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToShoppingList(result.rows[0]);
  }

  /**
   * Get shopping list by ID
   */
  async getById(listId: string, userId: string): Promise<ShoppingList | null> {
    const query = `
      SELECT sl.* FROM shopping_lists sl
      JOIN weekly_menus wm ON sl.menu_id = wm.id
      WHERE sl.id = $1 AND wm.user_id = $2
    `;
    const result = await pool.query(query, [listId, userId]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToShoppingList(result.rows[0]);
  }

  /**
   * Update shopping list items
   */
  async updateItems(listId: string, userId: string, items: ShoppingItem[]): Promise<ShoppingList> {
    // Verify ownership
    const existing = await this.getById(listId, userId);
    if (!existing) {
      throw new Error('Shopping list not found');
    }

    const query = `
      UPDATE shopping_lists
      SET items = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [JSON.stringify(items), listId]);

    return this.mapToShoppingList(result.rows[0]);
  }

  /**
   * Toggle item checked status
   */
  async toggleItemChecked(listId: string, userId: string, itemName: string): Promise<ShoppingList> {
    const list = await this.getById(listId, userId);
    if (!list) {
      throw new Error('Shopping list not found');
    }

    const items = list.items.map(item => {
      if (item.name.toLowerCase() === itemName.toLowerCase()) {
        return { ...item, checked: !item.checked };
      }
      return item;
    });

    return this.updateItems(listId, userId, items);
  }

  /**
   * Add custom item to shopping list
   */
  async addCustomItem(listId: string, userId: string, item: Omit<ShoppingItem, 'checked'>): Promise<ShoppingList> {
    const list = await this.getById(listId, userId);
    if (!list) {
      throw new Error('Shopping list not found');
    }

    const newItem: ShoppingItem = {
      ...item,
      checked: false
    };

    const items = [...list.items, newItem];

    return this.updateItems(listId, userId, items);
  }

  /**
   * Remove item from shopping list
   */
  async removeItem(listId: string, userId: string, itemName: string): Promise<ShoppingList> {
    const list = await this.getById(listId, userId);
    if (!list) {
      throw new Error('Shopping list not found');
    }

    const items = list.items.filter(
      item => item.name.toLowerCase() !== itemName.toLowerCase()
    );

    return this.updateItems(listId, userId, items);
  }

  /**
   * Delete shopping list
   */
  async delete(listId: string, userId: string): Promise<boolean> {
    // Verify ownership
    const existing = await this.getById(listId, userId);
    if (!existing) {
      return false;
    }

    const query = `
      DELETE FROM shopping_lists WHERE id = $1
    `;
    const result = await pool.query(query, [listId]);

    return result.rowCount > 0;
  }

  /**
   * Categorize ingredient for better organization
   */
  private categorizeIngredient(name: string): string {
    const lowerName = name.toLowerCase();

    // Proteins
    if (/chicken|beef|pork|fish|salmon|shrimp|turkey|lamb|tofu|egg/.test(lowerName)) {
      return 'Protein';
    }

    // Dairy
    if (/milk|cheese|butter|cream|yogurt|sour cream/.test(lowerName)) {
      return 'Dairy';
    }

    // Vegetables
    if (/tomato|onion|garlic|potato|carrot|broccoli|spinach|lettuce|cucumber|pepper|mushroom|celery|zucchini/.test(lowerName)) {
      return 'Vegetables';
    }

    // Fruits
    if (/apple|banana|orange|lemon|lime|berry|grape|melon/.test(lowerName)) {
      return 'Fruits';
    }

    // Grains & Pasta
    if (/pasta|rice|bread|flour|noodle|quinoa|oat|cereal/.test(lowerName)) {
      return 'Grains & Pasta';
    }

    // Canned & Jarred
    if (/canned|jar|sauce|paste|stock|broth/.test(lowerName)) {
      return 'Canned & Jarred';
    }

    // Spices & Seasonings
    if (/salt|pepper|spice|herb|oregano|basil|thyme|cumin|paprika|cinnamon/.test(lowerName)) {
      return 'Spices & Seasonings';
    }

    // Oils & Condiments
    if (/oil|vinegar|mayo|mustard|ketchup|soy sauce/.test(lowerName)) {
      return 'Oils & Condiments';
    }

    // Baking
    if (/sugar|baking|yeast|vanilla|chocolate/.test(lowerName)) {
      return 'Baking';
    }

    // Frozen
    if (/frozen/.test(lowerName)) {
      return 'Frozen';
    }

    return 'Other';
  }

  /**
   * Map database row to ShoppingList
   */
  private mapToShoppingList(row: any): ShoppingList {
    return {
      id: row.id,
      menu_id: row.menu_id,
      items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }
}

export const shoppingListService = new ShoppingListService();

// Made with Bob
