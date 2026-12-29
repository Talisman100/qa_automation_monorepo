export interface RecipeIngredient {
  id: string;
  name: string;
  desc: string | null;
  img: string | null;
  measure: string;
}

export interface RecipeData {
  id: number;
  title: string;
  category: string;
  owner_id: number;
  area: string | null;
  calories: number;
  instructions: string;
  description: string;
  thumb: string | null;
  time: string;
  created_at: string;
  updated_at: string;
  ingredients: RecipeIngredient[];
}

export interface RecipesListData {
  data: RecipeData[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface RecipesListResponseBody {
  status: number;
  message: string;
  data: RecipesListData;
}

// Authentication

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ApiUserData {
  id: number;
  name: string;
  email: string;
  avatar?: string | null;
  favorites?: number[];
  created_at: string;
  updated_at: string;
}

export interface RegisterResponseBody {
  status: number;
  message: string;
  data: ApiUserData;
}

export interface LoginResponseBody {
  status: number;
  message: string;
  data: {
    accessToken: string;
  };
}

export interface CurrentUserResponseBody {
  status: number;
  message: string;
  data: ApiUserData & {
    favorites: number[];
  };
}

// API errors

export interface ApiErrorResponseBody {
  status: number;
  message: string;
  data?: {
    message?: string;
    errors?: ValidationError[];
  };
}

export interface ValidationError {
  message: string;
  path: (string | number)[];
  type: string;
  context?: Record<string, unknown>;
}
// Categories

export interface CategoryData {
  id: number;
  name: string;
}

export interface CategoriesResponseBody {
  status: number;
  message: string;
  data: CategoryData[];
}
// Ingredients

export type IngredientData = Omit<RecipeIngredient, 'measure'>;

export interface IngredientsResponseBody {
  status: number;
  message: string;
  data: IngredientData[];
}
// Recipe details

export interface RecipeResponseBody {
  status: number;
  message: string;
  data: RecipeData;
}

export interface ApiSuccessResponseBody {
  status: number;
  message: string;
}
export interface FavoritesResponseBody
  extends RecipesListData {
  status: number;
  message: string;
}