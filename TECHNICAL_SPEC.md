# Pulse & Plate - Technical Specification

## Core Product Vision
A social-first fitness ecosystem allowing users to lose weight through a unique "Calorie Banking" system and zero-knowledge social accountability.

## 1. Dynamic Deficit Algorithm (Calorie Banking)
The "Calorie Banking" system allows users to allocate more calories to specific days (e.g., weekends) while maintaining a weekly deficit.

### Formulas
*   **BMR (Mifflin-St Jeor)**:
    *   Male: `10 * weight(kg) + 6.25 * height(cm) - 5 * age(y) + 5`
    *   Female: `10 * weight(kg) + 6.25 * height(cm) - 5 * age(y) - 161`
*   **TDEE (Total Daily Energy Expenditure)**: `BMR * Activity_Multiplier`
*   **Base Daily Goal**: `TDEE - Target_Deficit` (e.g., -500 for ~1lb/week loss).
*   **Weekly Calorie Budget**: `Base Daily Goal * 7`
*   **Weekend Buffer Total**: The amount of *extra* calories the user wants to allocate to buffer days (e.g., 1000 extra calories shared between Saturday and Sunday).
*   **Weekday Goal (Remaining Days)**: `((TDEE - 500) * 7 - Weekend_Buffer_Total) / Remaining_Days`

### Safety Floor (Non-Negotiable)
*   Male: Never calculate below `1200` kcal/day.
*   Female: Never calculate below `1000` kcal/day.

## 2. Privacy Toggles (Zero-Knowledge Accountability)
Users share their progress without sharing actual numbers (no raw weight or absolute calorie numbers shared).
*   **Shared Metrics**: 
    *   "Goal Completion %" (e.g., "User hit 100% of their calorie goal today").
    *   "Streaks" (e.g., "User tracked for 5 days in a row!").
*   **Private Metrics**: Actual body weight, absolute calorie intake, specific macros.

## 3. Advanced Features (Phases 5-8)
To support a robust daily logging experience, the app includes several advanced mechanics:

### 3.1 Smart Import
Users can upload legacy CSVs or PDF menus. The raw text is passed to an OpenAI Prompt (via `gpt-4-turbo-preview`) which parses the unstructured text and returns a clean, Zod-validated JSON array of `FoodLogs`.

### 3.2 Intelligent History Overwrites (Collision Detection)
To prevent accidental data loss, editing a past Daily Summary includes collision detection.
*   **The Rule**: If a user attempts to edit a Daily Summary's date to match a day that already has data, the app blocks the silent overwrite.
*   **The UI**: It pops up a Diff Modal showing "Existing" vs "New" data, forcing explicit confirmation before firing the `overrideDailyStat` Server Action.

### 3.3 Dashboard Sync Engine
The Dashboard uses a unified Date/Week Timeline Scroller to drive entirely different perspectives simultaneously.
*   **Daily Focus (The Gauge)**: Automatically recalculates the user's specific "Eaten vs Left" bank for the exact historical date selected.
*   **Weekly Focus (The Goal Projection)**: Uses the selected date to determine the `startOfWeek`, rendering a `Recharts` graph showing the trajectory of weight logged vs the "Shadow Plot" of the theoretical weight goal for that specific 7-day period.

## 4. Technology Stack
*   **Frontend**: Next.js 14 (App Router), Tailwind CSS, Shadcn/UI, Lucide.
*   **Data Visualization**: Recharts (for Macro Pie Charts and Projection Overlays).
*   **Backend**: Supabase, Prisma ORM.
*   **AI**: OpenAI/Gemini SDK.
*   **State & Validation**: React Query, Zod.
*   **Global Contexts**: Custom React Contexts (e.g., `UnitProvider` for instant KG/LB translation).
