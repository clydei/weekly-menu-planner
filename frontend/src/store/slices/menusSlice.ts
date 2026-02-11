import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '../../services/api';

interface MenuItem {
  id: string;
  menu_id: string;
  recipe_id: string;
  day_of_week: number;
  notes: string | null;
  recipe?: any;
}

interface Menu {
  id: string;
  user_id: string;
  week_start_date: string;
  name: string | null;
  created_at: string;
  updated_at: string;
  items?: MenuItem[];
}

interface MenusState {
  menus: Menu[];
  currentMenu: Menu | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: MenusState = {
  menus: [],
  currentMenu: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchUserMenus = createAsyncThunk(
  'menus/fetchUserMenus',
  async ({ limit, offset }: { limit?: number; offset?: number } = {}, { rejectWithValue }) => {
    try {
      const response = await apiClient.getUserMenus(limit, offset);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch menus');
    }
  }
);

export const createMenu = createAsyncThunk(
  'menus/create',
  async ({ weekStartDate, name }: { weekStartDate: string; name?: string }, { rejectWithValue }) => {
    try {
      const response = await apiClient.createMenu(weekStartDate, name);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create menu');
    }
  }
);

export const getMenuWithRecipes = createAsyncThunk(
  'menus/getWithRecipes',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.getMenuWithRecipes(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get menu');
    }
  }
);

export const updateMenu = createAsyncThunk(
  'menus/update',
  async ({ id, data }: { id: string; data: { name?: string; weekStartDate?: string } }, { rejectWithValue }) => {
    try {
      const response = await apiClient.updateMenu(id, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update menu');
    }
  }
);

export const deleteMenu = createAsyncThunk(
  'menus/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiClient.deleteMenu(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete menu');
    }
  }
);

export const addMenuItem = createAsyncThunk(
  'menus/addItem',
  async ({ menuId, recipeId, dayOfWeek, notes }: { menuId: string; recipeId: string; dayOfWeek: number; notes?: string }, { rejectWithValue }) => {
    try {
      const response = await apiClient.addMenuItem(menuId, recipeId, dayOfWeek, notes);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to add item');
    }
  }
);

export const removeMenuItem = createAsyncThunk(
  'menus/removeItem',
  async (itemId: string, { rejectWithValue }) => {
    try {
      await apiClient.removeMenuItem(itemId);
      return itemId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to remove item');
    }
  }
);

export const cloneMenu = createAsyncThunk(
  'menus/clone',
  async ({ menuId, weekStartDate }: { menuId: string; weekStartDate: string }, { rejectWithValue }) => {
    try {
      const response = await apiClient.cloneMenu(menuId, weekStartDate);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to clone menu');
    }
  }
);

const menusSlice = createSlice({
  name: 'menus',
  initialState,
  reducers: {
    clearCurrentMenu: (state) => {
      state.currentMenu = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch user menus
    builder.addCase(fetchUserMenus.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchUserMenus.fulfilled, (state, action) => {
      state.isLoading = false;
      state.menus = action.payload;
    });
    builder.addCase(fetchUserMenus.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Create menu
    builder.addCase(createMenu.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(createMenu.fulfilled, (state, action) => {
      state.isLoading = false;
      state.menus.unshift(action.payload);
      state.currentMenu = action.payload;
    });
    builder.addCase(createMenu.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Get menu with recipes
    builder.addCase(getMenuWithRecipes.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(getMenuWithRecipes.fulfilled, (state, action) => {
      state.isLoading = false;
      state.currentMenu = action.payload;
    });
    builder.addCase(getMenuWithRecipes.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Update menu
    builder.addCase(updateMenu.fulfilled, (state, action) => {
      const index = state.menus.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.menus[index] = action.payload;
      }
      if (state.currentMenu?.id === action.payload.id) {
        state.currentMenu = { ...state.currentMenu, ...action.payload };
      }
    });

    // Delete menu
    builder.addCase(deleteMenu.fulfilled, (state, action) => {
      state.menus = state.menus.filter(m => m.id !== action.payload);
      if (state.currentMenu?.id === action.payload) {
        state.currentMenu = null;
      }
    });

    // Add menu item
    builder.addCase(addMenuItem.fulfilled, (state, action) => {
      if (state.currentMenu) {
        if (!state.currentMenu.items) {
          state.currentMenu.items = [];
        }
        // Remove existing item for the same day if any
        state.currentMenu.items = state.currentMenu.items.filter(
          item => item.day_of_week !== action.payload.day_of_week
        );
        state.currentMenu.items.push(action.payload);
      }
    });

    // Remove menu item
    builder.addCase(removeMenuItem.fulfilled, (state, action) => {
      if (state.currentMenu?.items) {
        state.currentMenu.items = state.currentMenu.items.filter(
          item => item.id !== action.payload
        );
      }
    });

    // Clone menu
    builder.addCase(cloneMenu.fulfilled, (state, action) => {
      state.menus.unshift(action.payload);
    });
  },
});

export const { clearCurrentMenu, clearError } = menusSlice.actions;
export default menusSlice.reducer;

// Made with Bob
