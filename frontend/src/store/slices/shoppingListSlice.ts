import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '../../services/api';

interface ShoppingItem {
  name: string;
  amount: number;
  unit: string;
  category: string;
  checked: boolean;
}

interface ShoppingList {
  id: string;
  menu_id: string;
  items: ShoppingItem[];
  created_at: string;
  updated_at: string;
}

interface ShoppingListState {
  currentList: ShoppingList | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ShoppingListState = {
  currentList: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const generateShoppingList = createAsyncThunk(
  'shoppingList/generate',
  async (menuId: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.generateShoppingList(menuId);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to generate shopping list');
    }
  }
);

export const getShoppingListByMenuId = createAsyncThunk(
  'shoppingList/getByMenuId',
  async (menuId: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.getShoppingListByMenuId(menuId);
      return response.data;
    } catch (error: any) {
      // If shopping list doesn't exist (404), return null instead of error
      if (error.response?.status === 404) {
        return null;
      }
      return rejectWithValue(error.response?.data?.error || 'Failed to get shopping list');
    }
  }
);

export const toggleShoppingItem = createAsyncThunk(
  'shoppingList/toggleItem',
  async ({ listId, itemName }: { listId: string; itemName: string }, { rejectWithValue }) => {
    try {
      const response = await apiClient.toggleShoppingItem(listId, itemName);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to toggle item');
    }
  }
);

export const addCustomItem = createAsyncThunk(
  'shoppingList/addCustomItem',
  async ({ listId, item }: { listId: string; item: { name: string; amount: number; unit: string; category?: string } }, { rejectWithValue }) => {
    try {
      const response = await apiClient.addCustomItem(listId, item);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to add item');
    }
  }
);

export const removeShoppingItem = createAsyncThunk(
  'shoppingList/removeItem',
  async ({ listId, itemName }: { listId: string; itemName: string }, { rejectWithValue }) => {
    try {
      const response = await apiClient.removeShoppingItem(listId, itemName);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to remove item');
    }
  }
);

const shoppingListSlice = createSlice({
  name: 'shoppingList',
  initialState,
  reducers: {
    clearShoppingList: (state) => {
      state.currentList = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    // Optimistic update for toggling items
    toggleItemLocally: (state, action: PayloadAction<string>) => {
      if (state.currentList) {
        const item = state.currentList.items.find(i => i.name === action.payload);
        if (item) {
          item.checked = !item.checked;
        }
      }
    },
  },
  extraReducers: (builder) => {
    // Generate shopping list
    builder.addCase(generateShoppingList.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(generateShoppingList.fulfilled, (state, action) => {
      state.isLoading = false;
      state.currentList = action.payload;
    });
    builder.addCase(generateShoppingList.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Get shopping list by menu ID
    builder.addCase(getShoppingListByMenuId.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(getShoppingListByMenuId.fulfilled, (state, action) => {
      state.isLoading = false;
      state.currentList = action.payload;
    });
    builder.addCase(getShoppingListByMenuId.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Toggle shopping item
    builder.addCase(toggleShoppingItem.fulfilled, (state, action) => {
      state.currentList = action.payload;
    });

    // Add custom item
    builder.addCase(addCustomItem.fulfilled, (state, action) => {
      state.currentList = action.payload;
    });

    // Remove shopping item
    builder.addCase(removeShoppingItem.fulfilled, (state, action) => {
      state.currentList = action.payload;
    });
  },
});

export const { clearShoppingList, clearError, toggleItemLocally } = shoppingListSlice.actions;
export default shoppingListSlice.reducer;

// Made with Bob
