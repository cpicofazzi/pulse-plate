# Pulse & Plate: Codebase Overview

This document provides a plain-English explanation of how the Pulse & Plate application is built, where the important files live, and how the different pieces talk to each other. It is designed to help non-technical stakeholders, product managers, or new developers understand the architecture and locate crucial business logic.

---

## 🏗️ High-Level Architecture

Pulse & Plate is built using **Next.js**, a modern framework for React. It uses a "full-stack" approach, meaning both the frontend (what the user sees) and the backend (how data is saved) live in the same codebase.

*   **Frontend**: Built with React and Tailwind CSS for styling. We use `Recharts` for drawing graphs.
*   **Backend / Database Bridge**: We use Next.js "Server Actions." These are secure, server-side functions that the frontend can call directly to save or fetch data.
*   **Database ORM**: We use **Prisma**, which is a tool that lets us talk to our database using simple TypeScript instead of complex SQL queries. *(Note: Currently, some actions use mock memory arrays for rapid prototyping, but they are structured to be easily swapped to Prisma).*

---

## 📂 The `src/` Directory Breakdown

Everything important happens inside the `src` folder. Here is what each subfolder does:

### 1. `src/app/` (The Pages)
This folder controls all the actual pages a user can visit. The folder names dictate the URL (e.g., the `app/dashboard` folder creates the `pulseandplate.com/dashboard` page). Important files here:

*   **`page.tsx`**: The main entry point for a route.
*   **`layout.tsx`**: The wrapper around pages (e.g., adding the bottom navigation tab bar to all screens).
*   **`dashboard/page.tsx`**: The main hub showing calorie progression and weight projections.
*   **`log-day/page.tsx`**: The strict daily entry form.
*   **`history/page.tsx`**: The paginated, editable list of past logs.

### 2. `src/actions/` (The Brains / Database Handlers)
These files contain **Server Actions**. When a user clicks "Save" on the frontend, the frontend doesn't talk to the database directly; it calls a function in this folder. This is where security and final data formatting happen.

*   **`dailyStats.ts`**: Handles saving end-of-day summaries (Weight, Satiety, total Calories).
*   **`history.ts`**: Handles fetching historical data, deleting logs, and the **Override/Collision Logic** when a user tries to edit a log to a date that already exists.
*   **`smartImport.ts`**: The engine that talks to OpenAI to read PDF/CSV files and convert them into structured Food Logs.

### 3. `src/components/` (The Building Blocks)
These are reusable UI pieces that can be plugged into any page.

*   **`Dashboard.tsx`**: The complex UI for the dashboard, broken out into its own component to keep the main page file clean. It contains the unified unified Date/Week scroller logic.
*   **`UnitProvider.tsx`**: A crucial global "wrapper". This remembers if the user prefers Metric (KG) or Imperial (LB) and automatically translates numbers across the entire app.

### 4. `src/hooks/` & `src/services/` (The Engines)
Where the complex math lives, separated from the visual UI.

*   **`useCalorieEngine.ts`**: The core math file driving the "Calorie Banking" concept. It calculates BMR, TDEE, and distributes the Weekend Buffer across the week.

---

## 🛡️ Where are the "Guardrails" and Rules?

If you need to verify that the app is enforcing its strict rules, look in these specific files:

### 1. The Strict Macro Math Rule
*Where: `src/app/log-day/page.tsx`*
*   **The Rule**: You cannot save a daily log if the individual macros (Protein * 4, Carbs * 4, Fat * 9, Alcohol * 7) do not mathematically equal the total Calories you claim to have eaten.
*   **The Code**: Look for `const impliedCalories = ...` and the `isValid` boolean which includes a 10-calorie leniency allowance for nutrition label rounding errors. The "Save" button is hard-disabled if this fails.

### 2. The Absolute Calorie Floor Rule
*Where: `src/hooks/useCalorieEngine.ts`*
*   **The Rule**: The app will *never* recommend a daily goal lower than 1200 kcal for men or 1000 kcal for women, regardless of how intense their weekly weight loss target is.
*   **The Code**: Look for the `MINIMUM_CALS` object and how `Math.max()` is used to enforce the floor before returning the final target array.

### 3. Historical Data Overwrite Protection
*Where: `src/app/history/page.tsx`, `src/app/log-day/page.tsx` & `src/actions/history.ts`*
*   **The Rule**: If a user attempts to edit a Daily Summary's date to match a day that already has data, the app blocks the silent overwrite. It pops up a Diff Modal showing "Existing" vs "New" data, forcing explicit confirmation.
*   **The Code**: Look for the `handleSaveEdit` function in the history page checking for `const clash = data?.dailyStats.find(...)` or the collision check in `handleSubmit` on the log day page. If a clash is found, it pauses execution and opens the `collisionModalOpen` state. The actual merging happens via the `overrideDailyStat` server action.
