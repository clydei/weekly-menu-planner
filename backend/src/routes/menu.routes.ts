import { Router } from 'express';
import { menuController } from '../controllers/menu.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

/**
 * Menu Routes
 * Base path: /api/v1/menus
 * All routes require authentication
 */

// Menu CRUD operations
router.post('/', authenticateToken, menuController.createMenu.bind(menuController));
router.get('/', authenticateToken, menuController.getUserMenus.bind(menuController));
router.get('/:id', authenticateToken, menuController.getMenuById.bind(menuController));
router.get('/:id/with-recipes', authenticateToken, menuController.getMenuWithRecipes.bind(menuController));
router.put('/:id', authenticateToken, menuController.updateMenu.bind(menuController));
router.delete('/:id', authenticateToken, menuController.deleteMenu.bind(menuController));

// Menu item operations
router.post('/:id/items', authenticateToken, menuController.addMenuItem.bind(menuController));
router.get('/:id/items', authenticateToken, menuController.getMenuItems.bind(menuController));
router.put('/items/:itemId', authenticateToken, menuController.updateMenuItem.bind(menuController));
router.delete('/items/:itemId', authenticateToken, menuController.removeMenuItem.bind(menuController));

// Clone menu
router.post('/:id/clone', authenticateToken, menuController.cloneMenu.bind(menuController));

export default router;

// Made with Bob
