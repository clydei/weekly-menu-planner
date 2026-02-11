import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired, try to refresh
          try {
            const refreshResponse = await this.client.post('/auth/refresh');
            const { accessToken } = refreshResponse.data.data;
            localStorage.setItem('accessToken', accessToken);
            
            // Retry original request
            if (error.config) {
              error.config.headers.Authorization = `Bearer ${accessToken}`;
              return this.client.request(error.config);
            }
          } catch (refreshError) {
            // Refresh failed, logout user
            localStorage.removeItem('accessToken');
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(email: string, password: string, name?: string) {
    const response = await this.client.post('/auth/register', { email, password, name });
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response;
  }

  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response;
  }

  async logout() {
    const response = await this.client.post('/auth/logout');
    localStorage.removeItem('accessToken');
    return response.data;
  }

  async getCurrentUser() {
    const response = await this.client.get('/auth/me');
    return response.data;
  }

  // Recipe endpoints
  async searchRecipes(params: {
    protein?: string;
    maxReadyTime?: number;
    cuisine?: string;
    diet?: string;
    number?: number;
  }) {
    const response = await this.client.get('/recipes/search', { params });
    return response.data;
  }

  async getRecipeById(id: string) {
    const response = await this.client.get(`/recipes/${id}`);
    return response.data;
  }

  async getRandomRecipes(tags?: string, number?: number) {
    const response = await this.client.get('/recipes/random', { params: { tags, number } });
    return response.data;
  }

  async searchByIngredients(ingredients: string[], number?: number) {
    const response = await this.client.post('/recipes/search-by-ingredients', { ingredients, number });
    return response.data;
  }

  async getProteins() {
    const response = await this.client.get('/recipes/proteins');
    return response.data;
  }

  async getCuisines() {
    const response = await this.client.get('/recipes/cuisines');
    return response.data;
  }

  async getDiets() {
    const response = await this.client.get('/recipes/diets');
    return response.data;
  }

  // Menu endpoints
  async createMenu(weekStartDate: string, name?: string) {
    const response = await this.client.post('/menus', { weekStartDate, name });
    return response.data;
  }

  async getUserMenus(limit?: number, offset?: number) {
    const response = await this.client.get('/menus', { params: { limit, offset } });
    return response.data;
  }

  async getMenuById(id: string) {
    const response = await this.client.get(`/menus/${id}`);
    return response.data;
  }

  async getMenuWithRecipes(id: string) {
    const response = await this.client.get(`/menus/${id}/with-recipes`);
    return response.data;
  }

  async updateMenu(id: string, data: { name?: string; weekStartDate?: string }) {
    const response = await this.client.put(`/menus/${id}`, data);
    return response.data;
  }

  async deleteMenu(id: string) {
    const response = await this.client.delete(`/menus/${id}`);
    return response.data;
  }

  async addMenuItem(menuId: string, recipeId: string, dayOfWeek: number, notes?: string) {
    const response = await this.client.post(`/menus/${menuId}/items`, { recipeId, dayOfWeek, notes });
    return response.data;
  }

  async getMenuItems(menuId: string) {
    const response = await this.client.get(`/menus/${menuId}/items`);
    return response.data;
  }

  async updateMenuItem(itemId: string, data: { recipeId?: string; notes?: string }) {
    const response = await this.client.put(`/menus/items/${itemId}`, data);
    return response.data;
  }

  async removeMenuItem(itemId: string) {
    const response = await this.client.delete(`/menus/items/${itemId}`);
    return response.data;
  }

  async cloneMenu(menuId: string, weekStartDate: string) {
    const response = await this.client.post(`/menus/${menuId}/clone`, { weekStartDate });
    return response.data;
  }

  // Shopping list endpoints
  async generateShoppingList(menuId: string) {
    const response = await this.client.post(`/shopping-lists/generate/${menuId}`);
    return response.data;
  }

  async getShoppingListByMenuId(menuId: string) {
    const response = await this.client.get(`/shopping-lists/menu/${menuId}`);
    return response.data;
  }

  async getShoppingListById(id: string) {
    const response = await this.client.get(`/shopping-lists/${id}`);
    return response.data;
  }

  async updateShoppingList(id: string, items: any[]) {
    const response = await this.client.put(`/shopping-lists/${id}`, { items });
    return response.data;
  }

  async toggleShoppingItem(listId: string, itemName: string) {
    const response = await this.client.patch(`/shopping-lists/${listId}/items/${encodeURIComponent(itemName)}/toggle`);
    return response.data;
  }

  async addCustomItem(listId: string, item: { name: string; amount: number; unit: string; category?: string }) {
    const response = await this.client.post(`/shopping-lists/${listId}/items`, item);
    return response.data;
  }

  async removeShoppingItem(listId: string, itemName: string) {
    const response = await this.client.delete(`/shopping-lists/${listId}/items/${encodeURIComponent(itemName)}`);
    return response.data;
  }

  async deleteShoppingList(id: string) {
    const response = await this.client.delete(`/shopping-lists/${id}`);
    return response.data;
  }

  // Rating endpoints
  async rateRecipe(recipeId: string, rating: number, notes?: string) {
    const response = await this.client.post('/ratings', { recipeId, rating, notes });
    return response.data;
  }

  async getUserRating(recipeId: string) {
    const response = await this.client.get(`/ratings/recipe/${recipeId}/user`);
    return response.data;
  }

  async getUserRatings(limit?: number, offset?: number) {
    const response = await this.client.get('/ratings/user', { params: { limit, offset } });
    return response.data;
  }

  async getRecipeRatings(recipeId: string) {
    const response = await this.client.get(`/ratings/recipe/${recipeId}`);
    return response.data;
  }

  async getAverageRating(recipeId: string) {
    const response = await this.client.get(`/ratings/recipe/${recipeId}/average`);
    return response.data;
  }

  async getRecipeStats(recipeId: string) {
    const response = await this.client.get(`/ratings/recipe/${recipeId}/stats`);
    return response.data;
  }

  async updateRating(id: string, data: { rating?: number; notes?: string }) {
    const response = await this.client.put(`/ratings/${id}`, data);
    return response.data;
  }

  async deleteRating(id: string) {
    const response = await this.client.delete(`/ratings/${id}`);
    return response.data;
  }

  async getFavorites(limit?: number) {
    const response = await this.client.get('/ratings/favorites', { params: { limit } });
    return response.data;
  }
}

export const apiClient = new ApiClient();

// Made with Bob
