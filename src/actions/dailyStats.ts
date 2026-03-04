"use server";

import { revalidatePath } from "next/cache";

export async function upsertDailyStat(data: {
  userId: string;
  date: Date; // e.g., midnight of the chosen day
  weight?: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  alcohol?: number; // Added to interface
  satietyScore: number;
}) {
  try {
    /*
    // 1. Verify Authentication
    const session = await getServerSession();
    if (!session || session.user.id !== data.userId) throw new Error("Unauthorized");
 
    // 2. Insert or Update into Database based on unique constraint
    const stat = await prisma.dailyStat.upsert({
      where: {
        userId_date: {
          userId: data.userId,
          date: data.date,
        },
      },
      update: {
        weight: data.weight,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fat: data.fat,
        fiber: data.fiber,
        satietyScore: data.satietyScore,
      },
      create: {
        userId: data.userId,
        date: data.date,
        weight: data.weight,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fat: data.fat,
        fiber: data.fiber,
        satietyScore: data.satietyScore,
      },
    });
 
    revalidatePath("/stats");
    revalidatePath("/dashboard");
    return { success: true, data: stat };
    */

    // Mock response
    console.log("Mock saved daily stat:", data);
    return { success: true, data: { id: "mock-stat-id", ...data } };
  } catch (error) {
    console.error("[upsertDailyStat Error]:", error);
    return { success: false, error: "Failed to save daily stats." };
  }
}
