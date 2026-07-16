export interface UserProfile {
  name: string;
  gender: string;
  age: string;
  height: string;
  weight: string;
  occupation: string;
  sleep: string;
  preferences: string;
  focusArea: string;
}

export interface Meal {
  mealName: string;
  whyItFits: string;
  prepTime: string;
  ingredients: string[];
  calories: number;
  protein: string;
  carbs: string;
  fats: string;
}

export interface WorkplaceNutritionProfile {
  howJobAffectsBody: string;
  sleepMetabolismConnection: string;
}

export interface MealPlan {
  id?: string;
  createdAt?: string;
  name: string;
  occupation: string;
  workplaceNutritionProfile: WorkplaceNutritionProfile;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
  };
  quickPrepTip: string;
  encouragement: string;
}

export interface SavedPlan {
  id: string;
  profile: UserProfile;
  plan: MealPlan;
  createdAt: string;
}
