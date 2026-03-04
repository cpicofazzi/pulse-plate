"use client";

import { useState } from "react";
import { ArrowLeft, Sparkles, ChefHat, Flame } from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { generateRecipes, type AIKitchenRecipe } from "@/services/aiKitchen";
import { RecipeCard } from "@/components/RecipeCard";

// Mock fetching the user's current bank state
const fetchCurrentState = async () => {
    return {
        remainingCalories: 550,
        recentFoods: ["Oatmeal", "Chicken Salad"],
    };
};

export default function AIKitchenPage() {
    const [hasGenerated, setHasGenerated] = useState(false);
    const [recipes, setRecipes] = useState<AIKitchenRecipe[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { data: userState } = useQuery({
        queryKey: ["currentUserState"],
        queryFn: fetchCurrentState,
    });

    const handleGenerate = async () => {
        if (!userState) return;
        setIsGenerating(true);
        setError(null);
        try {
            const generated = await generateRecipes({
                recentFoods: userState.recentFoods,
                remainingCalories: userState.remainingCalories,
            });
            setRecipes(generated);
            setHasGenerated(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="md:max-w-md mx-auto min-h-screen bg-slate-900 text-white pb-20 relative overflow-hidden">

            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none" />

            <header className="px-6 pt-12 pb-6 flex items-center justify-between relative z-10">
                <Link href="/dashboard" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md transition-colors hover:bg-white/20">
                    <ArrowLeft size={20} />
                </Link>
                <div className="bg-white/10 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 backdrop-blur-md">
                    <Flame className="text-orange-400" size={14} />
                    {userState?.remainingCalories || 0} Left
                </div>
            </header>

            <div className="px-6 mt-4 relative z-10">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <ChefHat size={24} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-black tracking-tight">AI Kitchen</h1>
                </div>
                <p className="text-slate-400 font-medium mb-10 leading-relaxed text-sm">
                    Your personal Michelin-star chef. Get exact recipes tailored to your remaining Calorie Bank.
                </p>

                {!hasGenerated && (
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating || !userState}
                        className="w-full bg-white text-slate-900 py-5 rounded-3xl font-black text-lg shadow-xl shadow-white/10 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100"
                    >
                        {isGenerating ? (
                            <span className="flex items-center gap-2 animate-pulse">
                                Cooking thoughts... <Sparkles size={20} className="animate-spin" />
                            </span>
                        ) : (
                            <>
                                Generate Menu <Sparkles size={20} className="text-indigo-500" />
                            </>
                        )}
                    </button>
                )}

                {error && (
                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-200 text-sm font-medium text-center">
                        {error} (Hint: Is OPENAI_API_KEY set?)
                    </div>
                )}
            </div>

            {/* Results Carousel */}
            {hasGenerated && recipes.length > 0 && (
                <div className="mt-8 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="px-6 mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-white">Your Menu</h2>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Swipe Left</span>
                    </div>

                    <div className="flex gap-4 overflow-x-auto px-6 pb-8 snap-x snap-mandatory hide-scroll">
                        {recipes.map((recipe, i) => (
                            <RecipeCard
                                key={i}
                                recipe={recipe}
                                onLogged={() => window.location.href = '/dashboard'}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Global CSS for hiding scrollbar specifically here without breaking tailwind */}
            <style dangerouslySetInnerHTML={{
                __html: `
        .hide-scroll::-webkit-scrollbar { display: none; }
        .hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
        </div>
    );
}
