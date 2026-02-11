import { Request, Response } from 'express';
import { menuService } from '../services/menu.service';
import { z } from 'zod';

// Validation schemas
const createMenuSchema = z.object({
  weekStartDate: z.string().datetime(),
  name: z.string().optional()
});

const updateMenuSchema = z.object({
  name: z.string().optional(),
  weekStartDate: z.string().datetime().optional()
});

const addMenuItemSchema = z.object({
  recipeId: z.string(),
  dayOfWeek: z.number().min(0).max(6),
  notes: z.string().optional()
});

const updateMenuItemSchema = z.object({
  recipeId: z.string().optional(),
  notes: z.string().optional()
});

export class MenuController {
  /**
   * Create a new weekly menu
   * POST /api/v1/menus
   */
  async createMenu(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const validated = createMenuSchema.parse(req.body);

      const menu = await menuService.createMenu({
        userId,
        weekStartDate: new Date(validated.weekStartDate),
        name: validated.name
      });

      res.status(201).json({
        success: true,
        data: menu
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

      console.error('Error creating menu:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create menu'
      });
    }
  }

  /**
   * Get all menus for the authenticated user
   * GET /api/v1/menus
   */
  async getUserMenus(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const menus = await menuService.getUserMenus(userId, limit, offset);

      res.json({
        success: true,
        data: menus,
        count: menus.length
      });
    } catch (error: any) {
      console.error('Error fetching menus:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch menus'
      });
    }
  }

  /**
   * Get menu by ID
   * GET /api/v1/menus/:id
   */
  async getMenuById(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.id;
      const menu = await menuService.getMenuById(menuId, userId);

      if (!menu) {
        res.status(404).json({
          success: false,
          error: 'Menu not found'
        });
        return;
      }

      res.json({
        success: true,
        data: menu
      });
    } catch (error: any) {
      console.error('Error fetching menu:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch menu'
      });
    }
  }

  /**
   * Get menu with all recipes
   * GET /api/v1/menus/:id/with-recipes
   */
  async getMenuWithRecipes(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.id;
      const menu = await menuService.getMenuWithRecipes(menuId, userId);

      if (!menu) {
        res.status(404).json({
          success: false,
          error: 'Menu not found'
        });
        return;
      }

      res.json({
        success: true,
        data: menu
      });
    } catch (error: any) {
      console.error('Error fetching menu with recipes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch menu with recipes'
      });
    }
  }

  /**
   * Update menu
   * PUT /api/v1/menus/:id
   */
  async updateMenu(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.id;
      const validated = updateMenuSchema.parse(req.body);

      const updateData: any = {};
      if (validated.name !== undefined) {
        updateData.name = validated.name;
      }
      if (validated.weekStartDate !== undefined) {
        updateData.weekStartDate = new Date(validated.weekStartDate);
      }

      const menu = await menuService.updateMenu(menuId, userId, updateData);

      if (!menu) {
        res.status(404).json({
          success: false,
          error: 'Menu not found'
        });
        return;
      }

      res.json({
        success: true,
        data: menu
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

      console.error('Error updating menu:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update menu'
      });
    }
  }

  /**
   * Delete menu
   * DELETE /api/v1/menus/:id
   */
  async deleteMenu(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.id;
      const deleted = await menuService.deleteMenu(menuId, userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Menu not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Menu deleted successfully'
      });
    } catch (error: any) {
      console.error('Error deleting menu:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete menu'
      });
    }
  }

  /**
   * Add recipe to menu
   * POST /api/v1/menus/:id/items
   */
  async addMenuItem(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.id;
      
      // Verify menu belongs to user
      const menu = await menuService.getMenuById(menuId, userId);
      if (!menu) {
        res.status(404).json({
          success: false,
          error: 'Menu not found'
        });
        return;
      }

      const validated = addMenuItemSchema.parse(req.body);

      const item = await menuService.addMenuItem({
        menuId,
        recipeId: validated.recipeId,
        dayOfWeek: validated.dayOfWeek,
        notes: validated.notes
      });

      res.status(201).json({
        success: true,
        data: item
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

      console.error('Error adding menu item:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to add menu item'
      });
    }
  }

  /**
   * Get all items for a menu
   * GET /api/v1/menus/:id/items
   */
  async getMenuItems(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.id;
      
      // Verify menu belongs to user
      const menu = await menuService.getMenuById(menuId, userId);
      if (!menu) {
        res.status(404).json({
          success: false,
          error: 'Menu not found'
        });
        return;
      }

      const items = await menuService.getMenuItems(menuId);

      res.json({
        success: true,
        data: items,
        count: items.length
      });
    } catch (error: any) {
      console.error('Error fetching menu items:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch menu items'
      });
    }
  }

  /**
   * Update menu item
   * PUT /api/v1/menus/items/:itemId
   */
  async updateMenuItem(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const itemId = req.params.itemId;
      const validated = updateMenuItemSchema.parse(req.body);

      const item = await menuService.updateMenuItem(itemId, validated);

      res.json({
        success: true,
        data: item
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

      console.error('Error updating menu item:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update menu item'
      });
    }
  }

  /**
   * Remove item from menu
   * DELETE /api/v1/menus/items/:itemId
   */
  async removeMenuItem(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const itemId = req.params.itemId;
      const deleted = await menuService.removeMenuItem(itemId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Menu item not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Menu item removed successfully'
      });
    } catch (error: any) {
      console.error('Error removing menu item:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to remove menu item'
      });
    }
  }

  /**
   * Clone menu to a new week
   * POST /api/v1/menus/:id/clone
   */
  async cloneMenu(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const menuId = req.params.id;
      const { weekStartDate } = req.body;

      if (!weekStartDate) {
        res.status(400).json({
          success: false,
          error: 'weekStartDate is required'
        });
        return;
      }

      const newMenu = await menuService.cloneMenu(
        menuId,
        userId,
        new Date(weekStartDate)
      );

      res.status(201).json({
        success: true,
        data: newMenu
      });
    } catch (error: any) {
      console.error('Error cloning menu:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to clone menu'
      });
    }
  }
}

export const menuController = new MenuController();

// Made with Bob
