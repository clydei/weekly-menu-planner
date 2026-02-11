import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '../../services/api';

interface Recipe {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  prep_time: number;
  servings: number | null;
  difficulty: string | null;
  ingredients: any[];
  instructions: string[];
  cuisine: string | null;
  source_url: string | null;
}

interface RecipesState {
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  proteins: any[];
  cuisines: string[];
  diets: any[];
  isLoading: boolean;
  error: string | null;
  searchParams: {
    protein?: string;
    maxReadyTime?: number;
    cuisine?: string;
    diet?: string;
  };
}

const initialState: RecipesState = {
  recipes: [],
  selectedRecipe: null,
  proteins: [],
  cuisines: [],
  diets: [],
  isLoading: false,
  error: null,
  searchParams: {},
};

// Async thunks
export const searchRecipes = createAsyncThunk(
  'recipes/search',
  async (params: {
    protein?: string;
    maxReadyTime?: number;
    cuisine?: string;
    diet?: string;
    number?: number;
  }, { rejectWithValue }) => {
    try {
      const response = await apiClient.searchRecipes(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Search failed');
    }
  }
);

export const getRecipeById = createAsyncThunk(
  'recipes/getById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.getRecipeById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get recipe');
    }
  }
);

export const getRandomRecipes = createAsyncThunk(
  'recipes/getRandom',
  async ({ tags, number }: { tags?: string; number?: number }, { rejectWithValue }) => {
    try {
      const response = await apiClient.getRandomRecipes(tags, number);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get random recipes');
    }
  }
);

export const searchByIngredients = createAsyncThunk(
  'recipes/searchByIngredients',
  async ({ ingredients, number }: { ingredients: string[]; number?: number }, { rejectWithValue }) => {
    try {
      const response = await apiClient.searchByIngredients(ingredients, number);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Search failed');
    }
  }
);

export const fetchProteins = createAsyncThunk(
  'recipes/fetchProteins',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.getProteins();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch proteins');
    }
  }
);

export const fetchCuisines = createAsyncThunk(
  'recipes/fetchCuisines',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.getCuisines();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch cuisines');
    }
  }
);

export const fetchDiets = createAsyncThunk(
  'recipes/fetchDiets',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.getDiets();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch diets');
    }
  }
);

const recipesSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {
    clearRecipes: (state) => {
      state.recipes = [];
    },
    clearSelectedRecipe: (state) => {
      state.selectedRecipe = null;
    },
    setSearchParams: (state, action: PayloadAction<any>) => {
      state.searchParams = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Search recipes
    builder.addCase(searchRecipes.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(searchRecipes.fulfilled, (state, action) => {
      state.isLoading = false;
      state.recipes = action.payload;
    });
    builder.addCase(searchRecipes.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Get recipe by ID
    builder.addCase(getRecipeById.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(getRecipeById.fulfilled, (state, action) => {
      state.isLoading = false;
      state.selectedRecipe = action.payload;
    });
    builder.addCase(getRecipeById.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Get random recipes
    builder.addCase(getRandomRecipes.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(getRandomRecipes.fulfilled, (state, action) => {
      state.isLoading = false;
      state.recipes = action.payload;
    });
    builder.addCase(getRandomRecipes.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Search by ingredients
    builder.addCase(searchByIngredients.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(searchByIngredients.fulfilled, (state, action) => {
      state.isLoading = false;
      state.recipes = action.payload;
    });
    builder.addCase(searchByIngredients.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Fetch proteins
    builder.addCase(fetchProteins.fulfilled, (state, action) => {
      state.proteins = action.payload;
    });

    // Fetch cuisines
    builder.addCase(fetchCuisines.fulfilled, (state, action) => {
      state.cuisines = action.payload;
    });

    // Fetch diets
    builder.addCase(fetchDiets.fulfilled, (state, action) => {
      state.diets = action.payload;
    });
  },
});

export const { clearRecipes, clearSelectedRecipe, setSearchParams, clearError } = recipesSlice.actions;
export default recipesSlice.reducer;

// Made with Bob
