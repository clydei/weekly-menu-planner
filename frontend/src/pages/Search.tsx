import { useEffect, useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  TextField,
  MenuItem,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Rating,
  Divider,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import { AccessTime, Restaurant, Add } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  searchRecipes,
  getRecipeById,
  fetchProteins,
  fetchCuisines,
  fetchDiets,
  clearSelectedRecipe,
} from '../store/slices/recipesSlice';
import { fetchUserMenus, addMenuItem } from '../store/slices/menusSlice';

export default function Search() {
  const dispatch = useAppDispatch();
  const { recipes, selectedRecipe, proteins, cuisines, diets, isLoading, error } = useAppSelector(
    (state) => state.recipes
  );
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { menus } = useAppSelector((state) => state.menus);

  const [protein, setProtein] = useState('');
  const [maxReadyTime, setMaxReadyTime] = useState(45);
  const [cuisine, setCuisine] = useState('');
  const [diet, setDiet] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [addToMenuOpen, setAddToMenuOpen] = useState(false);
  const [selectedRecipeForMenu, setSelectedRecipeForMenu] = useState<any>(null);
  const [selectedMenuId, setSelectedMenuId] = useState('');
  const [selectedDay, setSelectedDay] = useState(0);

  useEffect(() => {
    dispatch(fetchProteins());
    dispatch(fetchCuisines());
    dispatch(fetchDiets());
    if (isAuthenticated) {
      dispatch(fetchUserMenus({ limit: 10 }));
    }
  }, [dispatch, isAuthenticated]);

  const handleSearch = () => {
    dispatch(
      searchRecipes({
        protein: protein || undefined,
        maxReadyTime,
        cuisine: cuisine || undefined,
        diet: diet || undefined,
        number: 12,
      })
    );
  };

  const handleViewDetails = (recipeId: string) => {
    const id = recipeId.replace('spoonacular-', '');
    dispatch(getRecipeById(id));
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    dispatch(clearSelectedRecipe());
  };

  const handleOpenAddToMenu = (recipe: any) => {
    setSelectedRecipeForMenu(recipe);
    setAddToMenuOpen(true);
    if (menus.length > 0) {
      setSelectedMenuId(menus[0].id);
    }
  };

  const handleCloseAddToMenu = () => {
    setAddToMenuOpen(false);
    setSelectedRecipeForMenu(null);
    setSelectedMenuId('');
    setSelectedDay(1);
  };

  const handleAddToMenu = async () => {
    if (!selectedMenuId || !selectedRecipeForMenu) return;

    try {
      // Strip the "spoonacular-" prefix from the recipe ID
      const recipeId = selectedRecipeForMenu.id.replace('spoonacular-', '');
      
      await dispatch(addMenuItem({
        menuId: selectedMenuId,
        recipeId: recipeId,
        dayOfWeek: selectedDay,
      })).unwrap();
      
      handleCloseAddToMenu();
      // Show success message (you can add a snackbar here)
    } catch (error) {
      console.error('Failed to add recipe to menu:', error);
    }
  };

  const daysOfWeek = [
    { value: 0, label: 'Monday' },
    { value: 1, label: 'Tuesday' },
    { value: 2, label: 'Wednesday' },
    { value: 3, label: 'Thursday' },
    { value: 4, label: 'Friday' },
    { value: 5, label: 'Saturday' },
    { value: 6, label: 'Sunday' },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Search Recipes
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Find delicious recipes ready in 30-45 minutes
        </Typography>

        {/* Search Filters */}
        <Card sx={{ p: 3, mb: 4 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                fullWidth
                label="Protein"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {proteins.map((p: any) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.icon} {p.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                fullWidth
                label="Max Time"
                value={maxReadyTime}
                onChange={(e) => setMaxReadyTime(Number(e.target.value))}
              >
                <MenuItem value={20}>20 minutes</MenuItem>
                <MenuItem value={30}>30 minutes</MenuItem>
                <MenuItem value={45}>45 minutes</MenuItem>
                <MenuItem value={60}>60 minutes</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                fullWidth
                label="Cuisine"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {cuisines.map((c: string) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                fullWidth
                label="Diet"
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {diets.map((d: any) => (
                  <MenuItem key={d.id} value={d.id}>
                    {d.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleSearch}
                disabled={isLoading}
              >
                {isLoading ? <CircularProgress size={24} /> : 'Search Recipes'}
              </Button>
            </Grid>
          </Grid>
        </Card>

        {/* Error Message */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Results */}
        {recipes.length > 0 && (
          <>
            <Typography variant="h6" gutterBottom>
              Found {recipes.length} recipes
            </Typography>
            <Grid container spacing={3}>
              {recipes.map((recipe: any) => (
                <Grid item xs={12} sm={6} md={4} key={recipe.id}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4,
                      },
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="200"
                      image={recipe.image_url || 'https://via.placeholder.com/400x300?text=No+Image'}
                      alt={recipe.title}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" gutterBottom noWrap>
                        {recipe.title}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                        <Chip
                          icon={<AccessTime />}
                          label={`${recipe.prep_time} min`}
                          size="small"
                          color="primary"
                        />
                        {recipe.difficulty && (
                          <Chip label={recipe.difficulty} size="small" variant="outlined" />
                        )}
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ 
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}>
                        {recipe.description}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button size="small" onClick={() => handleViewDetails(recipe.id)}>
                        View Details
                      </Button>
                      {isAuthenticated && (
                        <Button size="small" startIcon={<Add />} onClick={() => handleOpenAddToMenu(recipe)}>
                          Add to Menu
                        </Button>
                      )}
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        )}

        {/* No Results */}
        {!isLoading && recipes.length === 0 && !error && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Restaurant sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No recipes found. Try adjusting your filters.
            </Typography>
          </Box>
        )}
      </Box>

      {/* Recipe Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={handleCloseDetails}
        maxWidth="md"
        fullWidth
      >
        {selectedRecipe && (
          <>
            <DialogTitle>
              <Typography variant="h5">{selectedRecipe.title}</Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Chip icon={<AccessTime />} label={`${selectedRecipe.prep_time} min`} size="small" />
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
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDetails}>Close</Button>
              {isAuthenticated && (
                <Button variant="contained" startIcon={<Add />} onClick={() => {
                  handleCloseDetails();
                  handleOpenAddToMenu(selectedRecipe);
                }}>
                  Add to Menu
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Add to Menu Dialog */}
      <Dialog open={addToMenuOpen} onClose={handleCloseAddToMenu} maxWidth="sm" fullWidth>
        <DialogTitle>Add to Menu</DialogTitle>
        <DialogContent>
          {selectedRecipeForMenu && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                {selectedRecipeForMenu.title}
              </Typography>
            </Box>
          )}
          
          {menus.length === 0 ? (
            <Alert severity="info">
              You don't have any menus yet. Create a menu first to add recipes.
            </Alert>
          ) : (
            <>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Menu</InputLabel>
                <Select
                  value={selectedMenuId}
                  label="Select Menu"
                  onChange={(e) => setSelectedMenuId(e.target.value)}
                >
                  {menus.map((menu: any) => (
                    <MenuItem key={menu.id} value={menu.id}>
                      {menu.name || `Week of ${new Date(menu.week_start_date).toLocaleDateString()}`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Day of Week</InputLabel>
                <Select
                  value={selectedDay}
                  label="Day of Week"
                  onChange={(e) => setSelectedDay(Number(e.target.value))}
                >
                  {daysOfWeek.map((day) => (
                    <MenuItem key={day.value} value={day.value}>
                      {day.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAddToMenu}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddToMenu}
            disabled={!selectedMenuId || menus.length === 0}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

// Made with Bob
