import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    apiKeyConfigured: !!process.env.GEMINI_API_KEY,
  });
});

// JSON Schema for Meal Plan
const mealSchema = {
  type: Type.OBJECT,
  properties: {
    mealName: { type: Type.STRING, description: "Name of the meal" },
    whyItFits: { type: Type.STRING, description: "Specific explanation of why this meal fuels them for their job, aids recovery, or prevents occupational illnesses." },
    prepTime: { type: Type.STRING, description: "Preparation or cooking time, e.g., '10 mins' or '25 mins'" },
    ingredients: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of clean, functional ingredients"
    },
    calories: { type: Type.INTEGER, description: "Estimated calories" },
    protein: { type: Type.STRING, description: "Estimated protein in grams, e.g. '25g'" },
    carbs: { type: Type.STRING, description: "Estimated carbs in grams, e.g. '40g'" },
    fats: { type: Type.STRING, description: "Estimated fats in grams, e.g. '12g'" }
  },
  required: ["mealName", "whyItFits", "prepTime", "ingredients", "calories", "protein", "carbs", "fats"]
};

const mealPlanSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "The user's name" },
    occupation: { type: Type.STRING, description: "The user's occupation" },
    workplaceNutritionProfile: {
      type: Type.OBJECT,
      properties: {
        howJobAffectsBody: { type: Type.STRING, description: "Detailed, custom analysis of physical and mental toll, digestion, stress, and metabolism of their occupation." },
        sleepMetabolismConnection: { type: Type.STRING, description: "Explanation of how their sleep time (e.g. 5 hours vs 8 hours) impacts recovery, hormone levels, and how the nutrition plan adjusts for it." }
      },
      required: ["howJobAffectsBody", "sleepMetabolismConnection"]
    },
    meals: {
      type: Type.OBJECT,
      properties: {
        breakfast: mealSchema,
        lunch: mealSchema,
        dinner: mealSchema
      },
      required: ["breakfast", "lunch", "dinner"]
    },
    quickPrepTip: { type: Type.STRING, description: "One practical meal-prep tip or healthy snack recommendation tailored to their occupation." },
    encouragement: { type: Type.STRING, description: "Warm, supportive closing sentence of encouragement." }
  },
  required: ["name", "occupation", "workplaceNutritionProfile", "meals", "quickPrepTip", "encouragement"]
};

// API to generate personalized meal plan
app.post("/api/generate-plan", async (req, res) => {
  try {
    const { name, gender, age, height, weight, occupation, sleep, preferences, focusArea } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is not configured on the server. Please check the Secrets panel in AI Studio.",
      });
    }

    if (!name || !occupation) {
      return res.status(400).json({ error: "Name and occupation are required." });
    }

    const prompt = `You are a world-class Occupational Nutritionist and Culinary Health Coach.
Generate a highly personalized, daily 3-meal plan tailored to the physical/mental demands of the user's job and their physical profile.

User Metrics:
- Name: ${name}
- Gender: ${gender || "Not specified"}
- Age: ${age || "Not specified"} years old
- Height: ${height || "Not specified"} cm
- Weight: ${weight || "Not specified"} kg
- Occupation: ${occupation}
- Sleep Time: ${sleep || "Not specified"} hours of sleep per night
- Dietary Restrictions/Preferences: ${preferences || "None"}
- Primary Wellness Focus: ${focusArea || "Optimal Energy & Illness Prevention"}

Please structure your response perfectly matching the required schema. Ensure your dietary analysis is scientific, compassionate, and highly practical.
Target specific risks for their job (e.g. eye strain for desks, muscle wear for manual labor, circadian disruptions for shifts, public immune depletion). Make the lunch highly work-practical (easily packable or microwave-reheatable).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert, approachable Occupational Nutritionist and Culinary Health Coach. Your goal is to prescribe a personalized, daily three-meal plan (Breakfast, Lunch, and Dinner) designed to keep the user healthy, prevent illness, and fuel them specifically for the physical and mental demands of their job.",
        responseMimeType: "application/json",
        responseSchema: mealPlanSchema,
        temperature: 0.7,
      },
    });

    const textResult = response.text || "{}";
    const parsedData = JSON.parse(textResult);

    res.json(parsedData);
  } catch (error: any) {
    console.error("Error generating plan:", error);
    res.status(500).json({
      error: "Failed to generate your personalized meal plan.",
      details: error.message || error,
    });
  }
});

// API to swap a specific meal
app.post("/api/swap-meal", async (req, res) => {
  try {
    const { mealType, currentMeal, profile, swapInstruction } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is not configured.",
      });
    }

    const prompt = `You are an expert Occupational Nutritionist and Culinary Health Coach.
The user wants to swap their current ${mealType} with an alternative recommendation.

User Profile:
- Name: ${profile.name}
- Occupation: ${profile.occupation}
- Sleep: ${profile.sleep} hours
- Dietary Restrictions: ${profile.preferences || "None"}

Current ${mealType}:
- Meal Name: ${currentMeal.mealName}
- Focus: ${mealType === "breakfast" ? "Igniting & protecting" : mealType === "lunch" ? "Focus & sustained energy" : "Recover & repair"}

Special Swap instructions (if any): ${swapInstruction || "Provide a fresh alternative fitting their job requirements"}

Generate a replacement meal that fits the exact same constraints, but is different from the current meal.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an expert Occupational Nutritionist. Output a single meal object that replaces the current meal.`,
        responseMimeType: "application/json",
        responseSchema: mealSchema,
        temperature: 0.8,
      },
    });

    const textResult = response.text || "{}";
    const parsedMeal = JSON.parse(textResult);

    res.json(parsedMeal);
  } catch (error: any) {
    console.error("Error swapping meal:", error);
    res.status(500).json({
      error: "Failed to swap your meal.",
      details: error.message || error,
    });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
