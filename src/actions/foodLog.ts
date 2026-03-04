"use server";

import { revalidatePath } from "next/cache";
// import { prisma } from "@/lib/prisma";
// import { getServerSession } from "next-auth"; // Or Supabase auth equivalent

export async function logFood(data: {
    userId: string;
    name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    type: "FOOD" | "DRINK";
}) {
    try {
        /*
        // 1. Verify Authentication
        const session = await getServerSession();
        if (!session || session.user.id !== data.userId) {
          throw new Error("Unauthorized");
        }
    
        // 2. Insert into Database
        const newLog = await prisma.foodLog.create({
          data: {
            userId: data.userId,
            name: data.name,
            calories: data.calories,
            protein: data.protein,
            carbs: data.carbs,
            fat: data.fat,
            type: data.type,
          },
        });
    
        // 3. Revalidate Dashboard Cache so it refetches immediately
        revalidatePath("/dashboard");
    
        return { success: true, data: newLog };
        */

        // Mock response for now
        console.log("Mock logged food:", data);
        return { success: true, data: { id: "mock-id", ...data } };
    } catch (error) {
        console.error("[logFood Error]:", error);
        return { success: false, error: "Failed to log food." };
    }
}

export async function deleteFoodLog(logId: string, userId: string) {
    try {
        /*
        const session = await getServerSession();
        if (!session || session.user.id !== userId) throw new Error("Unauthorized");
    
        await prisma.foodLog.delete({
          where: {
            id: logId,
            userId: userId, // Ensure they own it
          }
        });
    
        revalidatePath("/dashboard");
        */
        console.log("Mock deleted food log:", logId);
        return { success: true };
    } catch (error) {
        console.error("[deleteFoodLog Error]:", error);
        return { success: false, error: "Failed to delete log." };
    }
}
