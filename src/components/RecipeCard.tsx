"use client";

import { useState } from "react";
import { CheckCircle2, Flame, Clock, ChefHat } from "lucide-react";
import type { AIKitchenRecipe } from "@/services/aiKitchen";
import { logFood } from "@/actions/foodLog";

interface Props {
    recipe: AIKitchenRecipe;
    onLogged: () => void;
}

export function RecipeCard({ recipe, onLogged }: Props) {
    const [isLogging, setIsLogging] = useState(false);
    const [isDone, setIsDone] = useState(false);

    const handleLog = async () => {
        setIsLogging(true);
        const result = await logFood({
            userId: "u1", // Mock User
            name: recipe.name,
            calories: recipe.calories,
            protein: recipe.macros.protein,
            carbs: recipe.macros.carbs,
            fat: recipe.macros.fat,
            type: "FOOD"
        });

        if (result.success) {
            setIsDone(true);
            setTimeout(() => {
                onLogged();
            }, 1000);
        }
        setIsLogging(false);
    };

    return (
        <div className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 min-w-[300px] w-full max-w-sm shrink-0 snap-center flex flex-col h-[520px]">

            {/* Header Info */}
            <div className="flex justify-between items-start mb-4">
                <div className="bg-indigo-50 text-indigo-600 rounded-full px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 shadow-sm">
                    <Clock size={14} /> {recipe.prepTimeMinutes} min
                </div>
                <div className="bg-orange-50 text-orange-600 rounded-full px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 shadow-sm">
                    <Flame size={14} /> {recipe.calories} kcal
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <h3 className="text-xl font-black text-slate-900 leading-tight mb-2">
                    {recipe.name}
                </h3>
                <p className="text-sm font-medium text-slate-500 mb-6 leading-relaxed">
                    {recipe.description}
                </p>

                {/* Macros */}
                <div className="flex gap-2 mb-6">
                    <div className="flex-1 bg-slate-50 rounded-2xl p-3 text-center border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Protein</p>
                        <p className="text-sm font-black text-slate-800">{recipe.macros.protein}g</p>
                    </div>
                    <div className="flex-1 bg-slate-50 rounded-2xl p-3 text-center border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Carbs</p>
                        <p className="text-sm font-black text-slate-800">{recipe.macros.carbs}g</p>
                    </div>
                    <div className="flex-1 bg-slate-50 rounded-2xl p-3 text-center border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Fat</p>
                        <p className="text-sm font-black text-slate-800">{recipe.macros.fat}g</p>
                    </div>
                </div>

                {/* Ingredients */}
                <div className="mb-4">
                    <h4 className="text-xs font-bold text-slate-900 uppercase mb-3 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <ChefHat size={14} className="text-slate-400" /> Ingredients
                    </h4>
                    <ul className="space-y-2">
                        {recipe.ingredients.map((ing, i) => (
                            <li key={i} className="text-sm font-medium text-slate-600 flex items-start gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-300 mt-1.5 shrink-0" />
                                {ing}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Action Button */}
            <div className="pt-4 mt-auto border-t border-slate-50 shrink-0">
                <button
                    onClick={handleLog}
                    disabled={isLogging || isDone}
                    className={`w-full py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 flex justify-center items-center gap-2
            ${isDone
                            ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                            : 'bg-slate-900 text-white shadow-slate-900/20 hover:bg-slate-800'
                        } disabled:opacity-80 disabled:scale-100`}
                >
                    {isLogging ? "Logging..." : isDone ? <><CheckCircle2 size={18} /> Menu Logged!</> : "I Ate This"}
                </button>
            </div>
        </div>
    );
}
