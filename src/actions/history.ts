"use server";

import { revalidatePath } from "next/cache";

// Mock Data
let mockDailyStats = [
    { id: "d1", date: new Date("2024-05-10"), calories: 2000, protein: 150, carbs: 200, fat: 60, alcohol: 0, fiber: 25, satietyScore: 8, weight: 85.0 },
    { id: "d2", date: new Date("2024-05-09"), calories: 2400, protein: 160, carbs: 250, fat: 70, alcohol: 15, fiber: 30, satietyScore: 9, weight: 85.2 },
];

let mockFoodLogs = [
    { id: "f1", name: "Chicken Salad", calories: 450, protein: 40, carbs: 10, fat: 25, alcohol: 0, timestamp: new Date("2024-05-10T12:00:00") },
    { id: "f2", name: "Oatmeal", calories: 300, protein: 10, carbs: 50, fat: 5, alcohol: 0, timestamp: new Date("2024-05-10T08:00:00") },
];

export async function fetchHistory(userId: string) {
    // return { dailyStats: await prisma.dailyStat.findMany(), foodLogs: await prisma.foodLog.findMany() }
    return { dailyStats: mockDailyStats, foodLogs: mockFoodLogs };
}

export async function deleteHistoryItem(id: string, type: "DAILY" | "FOOD") {
    try {
        if (type === "DAILY") {
            // await prisma.dailyStat.delete({ where: { id }});
            mockDailyStats = mockDailyStats.filter(s => s.id !== id);
        } else {
            // await prisma.foodLog.delete({ where: { id }});
            mockFoodLogs = mockFoodLogs.filter(f => f.id !== id);
        }

        revalidatePath("/history");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to delete item" };
    }
}

export async function overrideDailyStat(idToUpdate: string, idToDelete: string, data: any) {
    try {
        const delIndex = mockDailyStats.findIndex(s => s.id === idToDelete);
        if (delIndex !== -1) mockDailyStats.splice(delIndex, 1);

        const index = mockDailyStats.findIndex(s => s.id === idToUpdate);
        if (index !== -1) mockDailyStats[index] = { ...mockDailyStats[index], ...data };

        revalidatePath("/history");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to override stat" };
    }
}

export async function updateDailyStat(id: string, data: any) {
    try {
        // await prisma.dailyStat.update({ where: { id }, data });
        const index = mockDailyStats.findIndex(s => s.id === id);
        if (index !== -1) mockDailyStats[index] = { ...mockDailyStats[index], ...data };

        revalidatePath("/history");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to update stat" };
    }
}

export async function updateFoodLog(id: string, data: any) {
    try {
        // await prisma.foodLog.update({ where: { id }, data });
        const index = mockFoodLogs.findIndex(s => s.id === id);
        if (index !== -1) mockFoodLogs[index] = { ...mockFoodLogs[index], ...data };

        revalidatePath("/history");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to update food log" };
    }
}
