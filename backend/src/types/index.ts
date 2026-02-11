// User types
export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string | null;
  locale: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  dietary_restrictions: string[];
  allergies: string[];
  favorite_proteins: string[];
  max_prep_time: number;
  household_size: number;
  created_at: Date;
  updated_at: Date;
}

// Recipe types
export interface Recipe {
  id: string;
  external_id: string | null;
  source: string;
  title: string;
  description: string | null;
  prep_time: number;
  cook_time: number | null;
  total_time: number;
  servings: number | null;
  difficulty: string | null;
  image_url: string | null;
  source_url: string | null;
  ingredients: Ingredient[];
  instructions: string[];
  nutrition: Nutrition | null;
  tags: string[];
  main_protein: string | null;
  cuisine: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  original: string;
}

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// Menu types
export interface WeeklyMenu {
  id: string;
  user_id: string;
  week_start_date: Date;
  name: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface MenuItem {
  id: string;
  menu_id: string;
  recipe_id: string;
  day_of_week: number;
  notes: string | null;
  created_at: Date;
}

export interface RecipeRating {
  id: string;
  user_id: string;
  recipe_id: string;
  rating: number;
  notes: string | null;
  created_at: Date;
}

export interface ShoppingList {
  id: string;
  menu_id: string;
  items: ShoppingItem[];
  created_at: Date;
  updated_at: Date;
}

export interface ShoppingItem {
  name: string;
  amount: number;
  unit: string;
  category: string;
  checked: boolean;
}

// API Request/Response types
export interface SearchParams {
  query?: string;
  protein?: string;
  maxTime?: number;
  cuisine?: string;
  tags?: string[];
  limit?: number;
  offset?: number;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends AuthRequest {
  name?: string;
}

export interface AuthResponse {
  user: Omit<User, 'password_hash'>;
  accessToken: string;
  refreshToken: string;
}

export interface ApiError {
  error: string;
  message?: string;
  statusCode: number;
}

// Made with Bob
