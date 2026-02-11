import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Chip,
  CircularProgress,
  Link,
  Divider,
} from '@mui/material';
import {
  Add,
  Delete,
  ContentCopy,
  ShoppingCart,
  Edit,
  OpenInNew,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchUserMenus,
  createMenu,
  getMenuWithRecipes,
  deleteMenu,
  cloneMenu,
  clearCurrentMenu,
} from '../store/slices/menusSlice';
import { generateShoppingList } from '../store/slices/shoppingListSlice';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function MenuPlanner() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { menus, currentMenu, isLoading, error } = useAppSelector((state) => state.menus);
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [menuName, setMenuName] = useState('');
  const [weekStartDate, setWeekStartDate] = useState('');
  const [recipeDetailsOpen, setRecipeDetailsOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    dispatch(fetchUserMenus({ limit: 10 }));
  }, [dispatch, isAuthenticated, navigate]);

  const handleCreateMenu = () => {
    if (!weekStartDate) return;
    
    dispatch(createMenu({
      weekStartDate: new Date(weekStartDate).toISOString(),
      name: menuName || undefined,
    }));
    setCreateDialogOpen(false);
    setMenuName('');
    setWeekStartDate('');
  };

  const handleViewMenu = (menuId: string) => {
    dispatch(getMenuWithRecipes(menuId));
  };

  const handleDeleteMenu = (menuId: string) => {
    if (confirm('Are you sure you want to delete this menu?')) {
      dispatch(deleteMenu(menuId));
    }
  };

  const handleCloneMenu = (menuId: string) => {
    const newDate = prompt('Enter new week start date (YYYY-MM-DD):');
    if (newDate) {
      dispatch(cloneMenu({
        menuId,
        weekStartDate: new Date(newDate).toISOString(),
      }));
    }
  };

  const handleGenerateShoppingList = (menuId: string) => {
    dispatch(generateShoppingList(menuId));
    navigate('/shopping-list');
  };

  const getRecipeForDay = (dayOfWeek: number) => {
    return currentMenu?.items?.find((item: any) => item.day_of_week === dayOfWeek);
  };

  const handleViewRecipe = (recipe: any) => {
    setSelectedRecipe(recipe);
    setRecipeDetailsOpen(true);
  };

  const handleCloseRecipeDetails = () => {
    setRecipeDetailsOpen(false);
    setSelectedRecipe(null);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            My Menus
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setCreateDialogOpen(true)}
          >
            New Menu
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Current Menu View */}
        {currentMenu && (
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="h5" gutterBottom>
                    {currentMenu.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Week of {new Date(currentMenu.week_start_date).toLocaleDateString()}
                  </Typography>
                </Box>
                <Box>
                  <IconButton onClick={() => handleCloneMenu(currentMenu.id)} title="Clone Menu">
                    <ContentCopy />
                  </IconButton>
                  <IconButton onClick={() => handleGenerateShoppingList(currentMenu.id)} title="Generate Shopping List">
                    <ShoppingCart />
                  </IconButton>
                  <IconButton onClick={() => handleDeleteMenu(currentMenu.id)} color="error" title="Delete Menu">
                    <Delete />
                  </IconButton>
                </Box>
              </Box>

              <Grid container spacing={2}>
                {DAYS.map((day, index) => {
                  const recipe = getRecipeForDay(index);
                  return (
                    <Grid item xs={12} key={day}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            {day}
                          </Typography>
                          {recipe ? (
                            <Box>
                              <Link
                                component="button"
                                variant="body1"
                                onClick={() => handleViewRecipe(recipe.recipe)}
                                sx={{
                                  textAlign: 'left',
                                  textDecoration: 'none',
                                  '&:hover': { textDecoration: 'underline' },
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 0.5,
                                }}
                              >
                                {recipe.recipe?.title || 'Recipe details loading...'}
                                <OpenInNew fontSize="small" />
                              </Link>
                              {recipe.recipe && (
                                <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                                  <Chip
                                    label={`${recipe.recipe.prep_time} min`}
                                    size="small"
                                    color="primary"
                                  />
                                  <Chip
                                    label={`${recipe.recipe.servings} servings`}
                                    size="small"
                                  />
                                </Box>
                              )}
                              {recipe.notes && (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                  Note: {recipe.notes}
                                </Typography>
                              )}
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              No recipe planned
                            </Typography>
                          )}
                        </CardContent>
                        <CardActions>
                          <Button size="small" startIcon={<Add />} onClick={() => navigate('/search')}>
                            {recipe ? 'Change Recipe' : 'Add Recipe'}
                          </Button>
                          {recipe && (
                            <Button size="small" color="error">
                              Remove
                            </Button>
                          )}
                        </CardActions>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* Menu List */}
        <Typography variant="h6" gutterBottom>
          All Menus
        </Typography>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : menus.length === 0 ? (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No menus yet. Create your first menu to get started!
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setCreateDialogOpen(true)}
                sx={{ mt: 2 }}
              >
                Create Menu
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={2}>
            {menus.map((menu: any) => (
              <Grid item xs={12} sm={6} md={4} key={menu.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom noWrap>
                      {menu.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(menu.week_start_date).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button size="small" onClick={() => handleViewMenu(menu.id)}>
                      View
                    </Button>
                    <IconButton size="small" onClick={() => handleCloneMenu(menu.id)}>
                      <ContentCopy fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDeleteMenu(menu.id)} color="error">
                      <Delete fontSize="small" />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Create Menu Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Menu</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Menu Name (optional)"
            value={menuName}
            onChange={(e) => setMenuName(e.target.value)}
            margin="normal"
            placeholder="e.g., Week 7 Menu"
          />
          <TextField
            fullWidth
            label="Week Start Date"
            type="date"
            value={weekStartDate}
            onChange={(e) => setWeekStartDate(e.target.value)}
            margin="normal"
            required
            InputLabelProps={{ shrink: true }}
            helperText="Select the Monday of the week"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateMenu}
            disabled={!weekStartDate}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Recipe Details Dialog */}
      <Dialog
        open={recipeDetailsOpen}
        onClose={handleCloseRecipeDetails}
        maxWidth="md"
        fullWidth
      >
        {selectedRecipe && (
          <>
            <DialogTitle>
              <Typography variant="h5">{selectedRecipe.title}</Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Chip label={`${selectedRecipe.prep_time} min`} size="small" />
                <Chip label={`${selectedRecipe.servings} servings`} size="small" />
                {selectedRecipe.difficulty && (
                  <Chip label={selectedRecipe.difficulty} size="small" variant="outlined" />
                )}
              </Box>
            </DialogTitle>
            <DialogContent dividers>
              {selectedRecipe.image_url && (
                <Box
                  component="img"
                  src={selectedRecipe.image_url}
                  alt={selectedRecipe.title}
                  sx={{ width: '100%', borderRadius: 1, mb: 2 }}
                />
              )}
              
              <Typography variant="body1" paragraph>
                {selectedRecipe.description}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                Ingredients
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                {selectedRecipe.ingredients?.map((ing: any, index: number) => (
                  <li key={index}>
                    <Typography variant="body2">
                      {ing.amount} {ing.unit} {ing.name}
                    </Typography>
                  </li>
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                Instructions
              </Typography>
              <Box component="ol" sx={{ pl: 2 }}>
                {selectedRecipe.instructions?.map((step: string, index: number) => (
                  <li key={index}>
                    <Typography variant="body2" paragraph>
                      {step}
                    </Typography>
                  </li>
                ))}
              </Box>

              {selectedRecipe.source_url && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Link
                    href={selectedRecipe.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                  >
                    View Original Recipe <OpenInNew fontSize="small" />
                  </Link>
                </>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseRecipeDetails}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
}

// Made with Bob
