import { useEffect } from 'react';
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
} from '@mui/material';
import {
  Restaurant,
  CalendarMonth,
  ShoppingCart,
  Star,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { getCurrentUser } from '../store/slices/authSlice';

export default function Home() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token && !user) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, user]);

  const features = [
    {
      icon: <Restaurant sx={{ fontSize: 48, color: 'primary.main' }} />,
      title: 'Search Recipes',
      description: 'Find delicious recipes based on your favorite proteins. All recipes ready in 30-45 minutes!',
      action: 'Browse Recipes',
      path: '/search',
    },
    {
      icon: <CalendarMonth sx={{ fontSize: 48, color: 'primary.main' }} />,
      title: 'Plan Your Week',
      description: 'Create weekly meal plans and organize your dinners for the entire week.',
      action: 'Plan Menu',
      path: '/menu',
    },
    {
      icon: <ShoppingCart sx={{ fontSize: 48, color: 'primary.main' }} />,
      title: 'Shopping Lists',
      description: 'Auto-generate shopping lists from your menu. Never forget an ingredient!',
      action: 'View Lists',
      path: '/shopping-list',
    },
    {
      icon: <Star sx={{ fontSize: 48, color: 'primary.main' }} />,
      title: 'Rate & Save',
      description: 'Rate your favorite recipes and build your personal collection of go-to meals.',
      action: 'My Favorites',
      path: '/profile',
    },
  ];

  return (
    <Container maxWidth="lg">
      {/* Hero Section */}
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography
          variant="h2"
          component="h1"
          gutterBottom
          sx={{ fontWeight: 'bold', color: 'primary.main' }}
        >
          Weekly Menu Planner
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Plan your weekly dinners with ease. Quick recipes, smart shopping lists.
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4 }}>
          🇩🇰 Designed for Danish grocery stores • ⏱️ 30-45 minute recipes • 🥗 Healthy & delicious
        </Typography>
        
        {isAuthenticated ? (
          <Box>
            <Typography variant="h6" gutterBottom>
              Welcome back, {user?.name || user?.email}! 👋
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/search')}
              sx={{ mt: 2, mr: 2 }}
            >
              Start Planning
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/menu')}
              sx={{ mt: 2 }}
            >
              View My Menus
            </Button>
          </Box>
        ) : (
          <Box>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/register')}
              sx={{ mr: 2 }}
            >
              Get Started
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/login')}
            >
              Sign In
            </Button>
          </Box>
        )}
      </Box>

      {/* Features Grid */}
      <Box sx={{ py: 6 }}>
        <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4 }}>
          Everything You Need
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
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
                <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h6" component="h2" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
                <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
                  <Button
                    size="small"
                    onClick={() => navigate(feature.path)}
                    disabled={!isAuthenticated && feature.path !== '/search'}
                  >
                    {feature.action}
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* How It Works */}
      <Box sx={{ py: 6, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
          How It Works
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography variant="h2" color="primary.main" gutterBottom>
              1
            </Typography>
            <Typography variant="h6" gutterBottom>
              Search Recipes
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Browse recipes by protein type, cuisine, or dietary preferences
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h2" color="primary.main" gutterBottom>
              2
            </Typography>
            <Typography variant="h6" gutterBottom>
              Plan Your Week
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Add recipes to your weekly menu for each day of the week
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h2" color="primary.main" gutterBottom>
              3
            </Typography>
            <Typography variant="h6" gutterBottom>
              Shop Smart
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Generate a shopping list with all ingredients organized by category
            </Typography>
          </Grid>
        </Grid>
      </Box>

      {/* CTA Section */}
      {!isAuthenticated && (
        <Box sx={{ py: 6, textAlign: 'center', bgcolor: 'primary.main', color: 'white', borderRadius: 2, mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Ready to Get Started?
          </Typography>
          <Typography variant="body1" paragraph>
            Join thousands of users planning their weekly meals
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/register')}
            sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}
          >
            Create Free Account
          </Button>
        </Box>
      )}
    </Container>
  );
}

// Made with Bob
