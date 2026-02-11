import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import { Delete, Add, Print, Share } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  getShoppingListByMenuId,
  toggleShoppingItem,
  addCustomItem,
  removeShoppingItem,
  toggleItemLocally,
} from '../store/slices/shoppingListSlice';

const CATEGORIES = [
  'Protein',
  'Dairy',
  'Vegetables',
  'Fruits',
  'Grains & Pasta',
  'Canned & Jarred',
  'Spices & Seasonings',
  'Oils & Condiments',
  'Baking',
  'Frozen',
  'Other',
];

export default function ShoppingList() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { currentList, isLoading, error } = useAppSelector((state) => state.shoppingList);
  const { currentMenu } = useAppSelector((state) => state.menus);
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemAmount, setItemAmount] = useState(1);
  const [itemUnit, setItemUnit] = useState('');
  const [itemCategory, setItemCategory] = useState('Other');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (currentMenu) {
      dispatch(getShoppingListByMenuId(currentMenu.id));
    }
  }, [dispatch, currentMenu, isAuthenticated, navigate]);

  const handleToggleItem = (itemName: string) => {
    if (currentList) {
      // Optimistic update
      dispatch(toggleItemLocally(itemName));
      // API call
      dispatch(toggleShoppingItem({ listId: currentList.id, itemName }));
    }
  };

  const handleRemoveItem = (itemName: string) => {
    if (currentList && confirm('Remove this item from the list?')) {
      dispatch(removeShoppingItem({ listId: currentList.id, itemName }));
    }
  };

  const handleAddItem = () => {
    if (currentList && itemName && itemAmount && itemUnit) {
      dispatch(addCustomItem({
        listId: currentList.id,
        item: {
          name: itemName,
          amount: itemAmount,
          unit: itemUnit,
          category: itemCategory,
        },
      }));
      setAddDialogOpen(false);
      setItemName('');
      setItemAmount(1);
      setItemUnit('');
      setItemCategory('Other');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getItemsByCategory = (category: string) => {
    return currentList?.items.filter((item: any) => item.category === category) || [];
  };

  const getCompletionPercentage = () => {
    if (!currentList || currentList.items.length === 0) return 0;
    const checkedCount = currentList.items.filter((item: any) => item.checked).length;
    return Math.round((checkedCount / currentList.items.length) * 100);
  };

  if (!currentMenu) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            No Menu Selected
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Please select a menu first to generate a shopping list.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/menu')}>
            Go to Menu Planner
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Shopping List
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {currentMenu.name}
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={handlePrint} title="Print">
              <Print />
            </IconButton>
            <IconButton title="Share">
              <Share />
            </IconButton>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : currentList ? (
          <>
            {/* Progress */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="h6">
                    Progress
                  </Typography>
                  <Chip
                    label={`${getCompletionPercentage()}% Complete`}
                    color={getCompletionPercentage() === 100 ? 'success' : 'primary'}
                  />
                </Box>
                <Box
                  sx={{
                    width: '100%',
                    height: 8,
                    bgcolor: 'grey.200',
                    borderRadius: 1,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      width: `${getCompletionPercentage()}%`,
                      height: '100%',
                      bgcolor: 'primary.main',
                      transition: 'width 0.3s',
                    }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {currentList.items.filter((item: any) => item.checked).length} of {currentList.items.length} items
                </Typography>
              </CardContent>
            </Card>

            {/* Items by Category */}
            {CATEGORIES.map((category) => {
              const items = getItemsByCategory(category);
              if (items.length === 0) return null;

              return (
                <Card key={category} sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
                      {category}
                    </Typography>
                    <List dense>
                      {items.map((item: any, index: number) => (
                        <Box key={index}>
                          <ListItem
                            secondaryAction={
                              <IconButton
                                edge="end"
                                onClick={() => handleRemoveItem(item.name)}
                                size="small"
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            }
                            sx={{
                              textDecoration: item.checked ? 'line-through' : 'none',
                              opacity: item.checked ? 0.6 : 1,
                            }}
                          >
                            <ListItemIcon>
                              <Checkbox
                                edge="start"
                                checked={item.checked}
                                onChange={() => handleToggleItem(item.name)}
                              />
                            </ListItemIcon>
                            <ListItemText
                              primary={item.name}
                              secondary={`${item.amount} ${item.unit}`}
                            />
                          </ListItem>
                          {index < items.length - 1 && <Divider />}
                        </Box>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              );
            })}

            {/* Add Item Button */}
            <Button
              variant="outlined"
              fullWidth
              startIcon={<Add />}
              onClick={() => setAddDialogOpen(true)}
              sx={{ mt: 2 }}
            >
              Add Custom Item
            </Button>
          </>
        ) : (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No shopping list generated yet.
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/menu')}
                sx={{ mt: 2 }}
              >
                Go to Menu Planner
              </Button>
            </CardContent>
          </Card>
        )}
      </Box>

      {/* Add Item Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Custom Item</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Item Name"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            margin="normal"
            required
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Amount"
              type="number"
              value={itemAmount}
              onChange={(e) => setItemAmount(Number(e.target.value))}
              margin="normal"
              required
              sx={{ flex: 1 }}
            />
            <TextField
              label="Unit"
              value={itemUnit}
              onChange={(e) => setItemUnit(e.target.value)}
              margin="normal"
              required
              sx={{ flex: 1 }}
              placeholder="e.g., kg, pcs, ml"
            />
          </Box>
          <TextField
            select
            fullWidth
            label="Category"
            value={itemCategory}
            onChange={(e) => setItemCategory(e.target.value)}
            margin="normal"
          >
            {CATEGORIES.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddItem}
            disabled={!itemName || !itemAmount || !itemUnit}
          >
            Add Item
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

// Made with Bob
