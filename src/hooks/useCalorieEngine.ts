import { useState, useMemo } from 'react';

type Gender = 'MALE' | 'FEMALE';
type ActivityLevel = 'SEDENTARY' | 'LIGHTLY_ACTIVE' | 'MODERATELY_ACTIVE' | 'VERY_ACTIVE' | 'EXTRA_ACTIVE';

interface UserProfile {
    gender: Gender;
    age: number;
    weightKg: number;
    heightCm: number;
    activityLevel: ActivityLevel;
    targetDeficit?: number; // Default: 500
    bufferDays: number[]; // e.g., [6, 0] for Saturday and Sunday
    bufferExtraCaloriesTotal: number; // Total extra calories to split among buffer days
}

interface CalorieResults {
    bmr: number;
    tdee: number;
    weeklyBudget: number;
    weekdayGoal: number;
    bufferDayGoal: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
    SEDENTARY: 1.2,
    LIGHTLY_ACTIVE: 1.375,
    MODERATELY_ACTIVE: 1.55,
    VERY_ACTIVE: 1.725,
    EXTRA_ACTIVE: 1.9,
};

const SAFETY_FLOOR = {
    MALE: 1200,
    FEMALE: 1000,
};

export const useCalorieEngine = (profile: UserProfile | null) => {
    return useMemo((): CalorieResults | null => {
        if (!profile) return null;

        const {
            gender,
            age,
            weightKg,
            heightCm,
            activityLevel,
            targetDeficit = 500,
            bufferDays,
            bufferExtraCaloriesTotal,
        } = profile;

        // 1. Calculate BMR (Mifflin-St Jeor Equation)
        let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
        bmr += gender === 'MALE' ? 5 : -161;

        // 2. Calculate TDEE
        const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);

        // 3. Define the Safety Floor
        const floor = SAFETY_FLOOR[gender];

        // 4. Base Daily Goal (incorporating deficit, respecting floor)
        const baseDailyGoal = Math.max(tdee - targetDeficit, floor);

        // 5. Weekly Calorie Budget
        const weeklyBudget = baseDailyGoal * 7;

        // 6. Weekend/Buffer Buffer Split
        const numBufferDays = bufferDays.length;
        const numWeekdays = 7 - numBufferDays;

        if (numBufferDays === 0 || numWeekdays === 0) {
            return {
                bmr: Math.round(bmr),
                tdee,
                weeklyBudget,
                weekdayGoal: baseDailyGoal,
                bufferDayGoal: baseDailyGoal,
            };
        }

        // Dynamic Deficit Math:
        // Daily Goal = ((TDEE - targetDeficit) * 7 - Weekend_Buffer_Total) / Remaining_Days
        let weekdayGoal = Math.round(
            (baseDailyGoal * 7 - bufferExtraCaloriesTotal) / numWeekdays
        );

        // Safety Floor Check
        if (weekdayGoal < floor) {
            weekdayGoal = floor;
        }

        // Recalculate buffer goal based on the actual weekday contribution
        // Buffer Pool = Weekly Budget - (Weekday Goal * numWeekdays)
        const bufferPool = weeklyBudget - (weekdayGoal * numWeekdays);
        const bufferDayGoal = Math.round(bufferPool / numBufferDays);

        return {
            bmr: Math.round(bmr),
            tdee,
            weeklyBudget,
            weekdayGoal,
            bufferDayGoal,
        };
    }, [profile]);
};
