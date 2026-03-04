"use server";

import { z } from "zod";
import OpenAI from "openai";
// import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const DailyStatSchema = z.object({
    date: z.string(), // ISO String preferred
    calories: z.number().default(0),
    weight: z.number().optional(),
    protein: z.number().default(0),
    carbs: z.number().default(0),
    fat: z.number().default(0),
    fiber: z.number().default(0),
    satietyScore: z.number().min(1).max(10).default(7),
});

const AISmartImportSchema = z.object({
    logs: z.array(DailyStatSchema),
});

export async function processSmartImport(rawData: string, userId: string) {
    try {
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        const prompt = `
      You are an expert data parsing AI. The user has uploaded a raw dump of their historical health data (from a CSV, PDF, or text file).
      Your job is to extract exact daily summaries from this messy text and standardize them into an array of objects.

      Look for the following data points per day:
      - Date
      - Calories
      - Weight
      - Protein, Carbs, Fat, Fiber
      - Satiety Score (Estimate a 1-10 score based on notes if they exist, otherwise default to 7)

      Here is the messy text data:
      ---
      ${rawData.substring(0, 15000)} // Truncate to avoid context window blowouts
      ---

      Respond STRICTLY in JSON format matching the following schema:
      {
        "logs": [
          {
            "date": "YYYY-MM-DD",
            "calories": number,
            "weight": number (optional),
            "protein": number,
            "carbs": number,
            "fat": number,
            "fiber": number,
            "satietyScore": number (1-10)
          }
        ]
      }
    `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            response_format: { type: "json_object" },
            temperature: 0.1, // Low temperature for factual extraction
            messages: [
                {
                    role: "system",
                    content: "You strictly output valid JSON to parse messy health data into precise structures.",
                },
                { role: "user", content: prompt },
            ],
        });

        const content = completion.choices[0].message.content;
        if (!content) throw new Error("No content returned from LLM");

        const parsed = JSON.parse(content);

        // Strict Type Validation
        const validatedData = AISmartImportSchema.parse(parsed);

        // Bulk Insert into Database
        /*
        for (const log of validatedData.logs) {
          await prisma.dailyStat.upsert({
             where: {
                userId_date: {
                   userId: userId,
                   date: new Date(log.date)
                }
             },
             create: {
                userId: userId,
                date: new Date(log.date),
                calories: log.calories,
                weight: log.weight,
                protein: log.protein,
                carbs: log.carbs,
                fat: log.fat,
                fiber: log.fiber,
                satietyScore: log.satietyScore,
             },
             update: {
                calories: log.calories,
                weight: log.weight,
                protein: log.protein,
                carbs: log.carbs,
                fat: log.fat,
                fiber: log.fiber,
                satietyScore: log.satietyScore,
             }
          });
        }
    
        revalidatePath("/stats");
        revalidatePath("/dashboard");
        */

        console.log(`Mock AI Imported ${validatedData.logs.length} days of data`);

        return { success: true, count: validatedData.logs.length, data: validatedData.logs };

    } catch (error) {
        console.error("[Smart Import Error]:", error);
        return { success: false, error: "Failed to parse data. Ensure your API key is correct and the file contains valid health stats." };
    }
}
