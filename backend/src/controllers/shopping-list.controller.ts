import { Request, Response } from 'express';
import { shoppingListService } from '../services/shopping-list.service';
import { z } from 'zod';

// Validation schemas
const addCustomItemSchema = z.object({
  name: z.string().min(1),
  amount: z.number().positive(),
  unit: z.string().min(1),
  category: z.string().optional()
});

const updateItemsSchema = z.object({
  items: z.array(z.object({
    name: z.string().min(1),
    amount: z.number().positive(),
    unit: z.string().min(1),
    category: z.string().min(1),
    checked: z.boolean()
  }))
});

export class ShoppingListController {
  /**
   * Generate shopping list from menu
   * POST /api/v1/shopping-lists/generate/:menuId
   */
  async generateFromMenu(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.menuId;
      const shoppingList = await shoppingListService.generateFromMenu(menuId, userId);

      res.status(201).json({
        success: true,
        data: shoppingList
      });
    } catch (error: any) {
      console.error('Error generating shopping list:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate shopping list'
      });
    }
  }

  /**
   * Get shopping list by menu ID
   * GET /api/v1/shopping-lists/menu/:menuId
   */
  async getByMenuId(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.menuId;
      const shoppingList = await shoppingListService.getByMenuId(menuId, userId);

      if (!shoppingList) {
        res.status(404).json({
          success: false,
          error: 'Shopping list not found'
        });
        return;
      }

      res.json({
        success: true,
        data: shoppingList
      });
    } catch (error: any) {
      console.error('Error fetching shopping list:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch shopping list'
      });
    }
  }

  /**
   * Get shopping list by ID
   * GET /api/v1/shopping-lists/:id
   */
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const listId = req.params.id;
      const shoppingList = await shoppingListService.getById(listId, userId);

      if (!shoppingList) {
        res.status(404).json({
          success: false,
          error: 'Shopping list not found'
        });
        return;
      }

      res.json({
        success: true,
        data: shoppingList
      });
    } catch (error: any) {
      console.error('Error fetching shopping list:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch shopping list'
      });
    }
  }

  /**
   * Update shopping list items
   * PUT /api/v1/shopping-lists/:id
   */
  async updateItems(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const listId = req.params.id;
      const validated = updateItemsSchema.parse(req.body);

      const shoppingList = await shoppingListService.updateItems(
        listId,
        userId,
        validated.items as any
      );

      res.json({
        success: true,
        data: shoppingList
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

      console.error('Error updating shopping list:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update shopping list'
      });
    }
  }

  /**
   * Toggle item checked status
   * PATCH /api/v1/shopping-lists/:id/items/:itemName/toggle
   */
  async toggleItemChecked(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const listId = req.params.id;
      const itemName = decodeURIComponent(req.params.itemName);

      const shoppingList = await shoppingListService.toggleItemChecked(
        listId,
        userId,
        itemName
      );

      res.json({
        success: true,
        data: shoppingList
      });
    } catch (error: any) {
      console.error('Error toggling item:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to toggle item'
      });
    }
  }

  /**
   * Add custom item to shopping list
   * POST /api/v1/shopping-lists/:id/items
   */
  async addCustomItem(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const listId = req.params.id;
      const validated = addCustomItemSchema.parse(req.body);

      const item = {
        name: validated.name,
        amount: validated.amount,
        unit: validated.unit,
        category: validated.category || 'Other'
      };

      const shoppingList = await shoppingListService.addCustomItem(
        listId,
        userId,
        item
      );

      res.status(201).json({
        success: true,
        data: shoppingList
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

      console.error('Error adding custom item:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to add custom item'
      });
    }
  }

  /**
   * Remove item from shopping list
   * DELETE /api/v1/shopping-lists/:id/items/:itemName
   */
  async removeItem(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const listId = req.params.id;
      const itemName = decodeURIComponent(req.params.itemName);

      const shoppingList = await shoppingListService.removeItem(
        listId,
        userId,
        itemName
      );

      res.json({
        success: true,
        data: shoppingList
      });
    } catch (error: any) {
      console.error('Error removing item:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to remove item'
      });
    }
  }

  /**
   * Delete shopping list
   * DELETE /api/v1/shopping-lists/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const listId = req.params.id;
      const deleted = await shoppingListService.delete(listId, userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Shopping list not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Shopping list deleted successfully'
      });
    } catch (error: any) {
      console.error('Error deleting shopping list:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete shopping list'
      });
    }
  }
}

export const shoppingListController = new ShoppingListController();

// Made with Bob
