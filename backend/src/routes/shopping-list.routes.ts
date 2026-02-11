import { Router } from 'express';
import { shoppingListController } from '../controllers/shopping-list.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

/**
 * Shopping List Routes
 * Base path: /api/v1/shopping-lists
 * All routes require authentication
 */

// Generate shopping list from menu
router.post('/generate/:menuId', authenticateToken, shoppingListController.generateFromMenu.bind(shoppingListController));

// Get shopping list
router.get('/menu/:menuId', authenticateToken, shoppingListController.getByMenuId.bind(shoppingListController));
router.get('/:id', authenticateToken, shoppingListController.getById.bind(shoppingListController));

// Update shopping list
router.put('/:id', authenticateToken, shoppingListController.updateItems.bind(shoppingListController));

// Item operations
router.patch('/:id/items/:itemName/toggle', authenticateToken, shoppingListController.toggleItemChecked.bind(shoppingListController));
router.post('/:id/items', authenticateToken, shoppingListController.addCustomItem.bind(shoppingListController));
router.delete('/:id/items/:itemName', authenticateToken, shoppingListController.removeItem.bind(shoppingListController));

// Delete shopping list
router.delete('/:id', authenticateToken, shoppingListController.delete.bind(shoppingListController));

export default router;

// Made with Bob
