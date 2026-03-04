import { z } from "zod";
import OpenAI from "openai";

// Define the precise schema we expect the LLM to return
export const RecipeSchema = z.object({
    name: z.string(),
    description: z.string(),
    prepTimeMinutes: z.number(),
    calories: z.number(),
    macros: z.object({
        protein: z.number(),
        carbs: z.number(),
        fat: z.number(),
    }),
    ingredients: z.array(z.string()),
    instructions: z.array(z.string()),
});

export const AIKitchenResponseSchema = z.object({
    recipes: z.array(RecipeSchema).length(3),
});

export type AIKitchenRecipe = z.infer<typeof RecipeSchema>;

/**
 * Service to generate dynamic recipes based on available calories and history.
 * 
 * @param recentFoods - Array of food names the user ate recently to avoid repetition
 * @param remainingCalories - The user's exact remaining budget for the day
 * @returns Array of 3 validated recipe objects
 * 
 * Note: Since this uses OpenAI and raw API keys, this function MUST be called
 * from a secure Server Action (e.g., "use server") or an API Route in Next.js,
 * never directly from the client.
 */
export async function generateRecipes({
    recentFoods,
    remainingCalories,
}: {
    recentFoods: string[];
    remainingCalories: number;
}): Promise<AIKitchenRecipe[]> {
    const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });

    const prompt = `
    You are an expert nutritionist and culinary chef.
    The user has EXACTLY ${remainingCalories} calories left in their Calorie Bank for today.
    Recently, they have eaten: ${recentFoods.length ? recentFoods.join(", ") : "Nothing yet"}.
    
    Provide 3 distinct recipe ideas that fit into their remaining calorie budget.
    - If they have a lot of calories left (>800), provide filling, macro-friendly meals.
    - If they have very few (<300), provide satisfying low-cal snacks.
    - AVOID repeating flavor profiles from their recent foods.
    
    Respond STRICTLY in JSON format matching the following schema:
    {
      "recipes": [
        {
          "name": "string",
          "description": "string",
          "prepTimeMinutes": number,
          "calories": number,
          "macros": { "protein": number, "carbs": number, "fat": number },
          "ingredients": ["string"],
          "instructions": ["string"]
        }
      ]
    }
  `;

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            response_format: { type: "json_object" },
            temperature: 0.7,
            messages: [
                {
                    role: "system",
                    content: "You are a helpful AI nutritionist that outputs strictly valid JSON.",
                },
                { role: "user", content: prompt },
            ],
        });

        const content = completion.choices[0].message.content;
        if (!content) throw new Error("No content returned from LLM");

        const parsed = JSON.parse(content);

        // Strict Type Validation: Enforce our production guardrails
        // Throws an error if the LLM hallucinates an invalid structure
        const validatedData = AIKitchenResponseSchema.parse(parsed);

        return validatedData.recipes;
    } catch (error) {
        console.error("[AI Kitchen Error]:", error);
        throw new Error("Failed to generate recipes. Please try again or adjust your criteria.");
    }
}
