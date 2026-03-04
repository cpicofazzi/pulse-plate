"use server";

// Mock data approach while avoiding full DB setup in this environment
// We'll simulate fetching real DailyStats and FoodLogs for a given date/week

export async function getDashboardData(userId: string, dateStr: string) {
    const targetDate = new Date(dateStr);

    // 1. Calculate consumed calories for the specific day
    // In Prisma: await prisma.foodLog.aggregate({ where: { userId, timestamp: { /* today */ } }, _sum: { calories: true } })

    // Simulate finding food logs for the date (we'll just use a random seed based on date string so it changes per day but stays stable)
    const seed = dateStr.charCodeAt(dateStr.length - 1);
    const mockConsumed = 1200 + (seed * 50);

    // 2. Fetch User Goal
    // In Prisma: await prisma.user.findUnique({ where: { id: userId } })
    const baseGoal = 2200;

    // 3. Goal Projection Calculation
    // Find the start of the week (Monday)
    const day = targetDate.getDay();
    const diff = targetDate.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(targetDate.setDate(diff));

    // In Prisma: await prisma.dailyStat.findMany({ where: { userId, date: { gte: startOfWeek } } })

    // Simulate historical static data + recalculated shadow plot for the week
    const staticHistory = [
        { day: 'Mon', actual: 85.0, projected: 85.0 },
        { day: 'Tue', actual: 84.8, projected: 84.9 },
        { day: 'Wed', actual: 84.8, projected: 84.8 },
        { day: 'Thu', actual: 84.6, projected: 84.7 },
        { day: 'Fri', actual: 84.5, projected: 84.6 },
        { day: 'Sat', actual: null, projected: 84.5 },
        { day: 'Sun', actual: null, projected: 84.4 },
    ];

    return {
        consumed: mockConsumed,
        goal: baseGoal,
        projectionData: staticHistory,
        projectedEndOfWeek: 84.4, // End of shadow plot
        targetEndOfWeek: 84.0,    // Hard goal
    };
}
