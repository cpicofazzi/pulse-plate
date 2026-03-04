"use client";

import { useState, useMemo } from "react";
import { ArrowLeft, CheckCircle2, Calculator, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { upsertDailyStat } from "@/actions/dailyStats";
import { useUnitSystem } from "@/components/UnitProvider";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { fetchHistory } from "@/actions/history";

export default function LogDayPage() {
    const { weightLabel, toKg, formatWeight } = useUnitSystem();
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // Collision Modal
    const [collisionModalOpen, setCollisionModalOpen] = useState(false);
    const [existingStat, setExistingStat] = useState<any>(null);

    const { data: historyData } = useQuery({
        queryKey: ["history"],
        queryFn: () => fetchHistory("u1"),
    });

    // Form State
    const [dateStr, setDateStr] = useState(new Date().toISOString().split("T")[0]);
    const [weight, setWeight] = useState("");
    const [calories, setCalories] = useState("");
    const [protein, setProtein] = useState("");
    const [carbs, setCarbs] = useState("");
    const [fat, setFat] = useState("");
    const [fiber, setFiber] = useState("");
    const [alcohol, setAlcohol] = useState("");
    const [satietyScore, setSatietyScore] = useState("7");

    // Macro Calculations
    const p = Number(protein) || 0;
    const c = Number(carbs) || 0;
    const f = Number(fat) || 0;
    const a = Number(alcohol) || 0;
    const totalCals = Number(calories) || 0;

    const impliedCalories = useMemo(() => {
        return (p * 4) + (c * 4) + (f * 9) + (a * 7);
    }, [p, c, f, a]);

    const macroData = useMemo(() => [
        { name: "Protein", value: p * 4, color: "#4f46e5" }, // Indigo
        { name: "Carbs", value: c * 4, color: "#cbd5e1" },   // Slate
        { name: "Fat", value: f * 9, color: "#0f172a" },     // Dark Slate
        { name: "Alcohol", value: a * 7, color: "#f59e0b" }, // Amber
    ].filter(d => d.value > 0), [p, c, f, a]);

    // Strict Validation Logic
    // Allowing a 10 calorie leniency for nutrition label rounding errors
    const isValid = totalCals > 0 && Math.abs(impliedCalories - totalCals) <= 10;
    const hasMacros = impliedCalories > 0;
    const showError = hasMacros && !isValid;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid) return;

        // Check for collision
        const clash = historyData?.dailyStats.find((s: any) =>
            new Date(s.date).toLocaleDateString() === new Date(dateStr).toLocaleDateString()
        );

        if (clash) {
            setExistingStat(clash);
            setCollisionModalOpen(true);
            return;
        }

        await executeSave();
    };

    const executeSave = async () => {
        setIsLoading(true);

        const result = await upsertDailyStat({
            userId: "u1", // Mock User
            date: new Date(dateStr),
            weight: weight ? toKg(Number(weight)) : undefined,
            calories: totalCals,
            protein: p,
            carbs: c,
            fat: f,
            fiber: Number(fiber) || 0,
            alcohol: a,
            satietyScore: Number(satietyScore),
        });

        if (result.success) {
            setIsSuccess(true);
            setCollisionModalOpen(false);
            setTimeout(() => {
                window.location.href = "/dashboard";
            }, 1500);
        }

        setIsLoading(false);
    };

    return (
        <div className="md:max-w-md mx-auto min-h-screen bg-slate-50 text-slate-900 pb-20 pt-10 px-6">

            <header className="flex items-center justify-between mb-8">
                <Link href="/dashboard" className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-200">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-black tracking-tight">Log Day</h1>
                <div className="w-10" />
            </header>

            {/* Visual Macro Breakdown */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6 flex items-center justify-between pointer-events-none">
                <div className="flex-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Breakdown</h3>
                    <div className={`text-2xl font-black ${showError ? 'text-red-500' : 'text-slate-900'}`}>
                        {impliedCalories} <span className="text-sm font-bold text-slate-400">kcal</span>
                    </div>
                    {showError && (
                        <div className="text-[10px] font-bold text-red-500 uppercase mt-1 flex items-center gap-1">
                            <AlertTriangle size={12} /> Macros don't add up
                        </div>
                    )}
                </div>
                <div className="w-24 h-24 shrink-0 -my-4 relative">
                    {hasMacros ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={macroData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={25}
                                    outerRadius={40}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                    animationBegin={0}
                                    animationDuration={800}
                                >
                                    {macroData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="absolute inset-0 m-auto w-[80px] h-[80px] rounded-full border-[8px] border-slate-100" />
                    )}
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col gap-6">

                <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">Date</label>
                    <input
                        type="date"
                        required
                        value={dateStr}
                        onChange={(e) => setDateStr(e.target.value)}
                        className="w-full rounded-2xl border-slate-200 bg-slate-50 py-3.5 px-4 outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-slate-800"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-1.5"><Calculator size={14} className="text-indigo-500" /> Totals</span>
                        {showError && <span className="text-[10px] text-red-500">Should be ~{impliedCalories}</span>}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <input type="number" required placeholder="Label Calories" value={calories} onChange={(e) => setCalories(e.target.value)} className={`rounded-xl border-2 py-3 px-4 outline-none font-medium text-sm ${showError ? 'border-red-300 bg-red-50 focus:ring-red-500 text-red-900' : 'border-transparent bg-slate-50 focus:ring-2 focus:ring-indigo-500 text-slate-800'}`} />
                        <input type="number" step="0.1" placeholder={`Weight (${weightLabel}) optional`} value={weight} onChange={(e) => setWeight(e.target.value)} className="rounded-xl border-2 border-transparent bg-slate-50 py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm text-slate-800" />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">Macros & Fiber (g)</label>
                    <div className="grid grid-cols-2 flex-wrap gap-3">
                        <input type="number" required placeholder="Protein" value={protein} onChange={(e) => setProtein(e.target.value)} className="rounded-xl border-2 border-transparent bg-slate-50 py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm text-slate-800" />
                        <input type="number" required placeholder="Carbs" value={carbs} onChange={(e) => setCarbs(e.target.value)} className="rounded-xl border-2 border-transparent bg-slate-50 py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm text-slate-800" />
                        <input type="number" required placeholder="Fat" value={fat} onChange={(e) => setFat(e.target.value)} className="rounded-xl border-2 border-transparent bg-slate-50 py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm text-slate-800" />
                        <input type="number" required placeholder="Fiber" value={fiber} onChange={(e) => setFiber(e.target.value)} className="rounded-xl border-2 border-transparent bg-slate-50 py-3 px-4 outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm text-slate-800" />
                        <input type="number" placeholder="Alcohol (opt)" value={alcohol} onChange={(e) => setAlcohol(e.target.value)} className="col-span-2 rounded-xl border-2 border-transparent bg-amber-50 py-3 px-4 outline-none focus:ring-2 focus:ring-amber-500 font-medium text-sm text-slate-800 placeholder:text-amber-700/50" />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex justify-between">
                        Satiety Score
                        <span className="text-indigo-600">{satietyScore} / 10</span>
                    </label>
                    <input
                        type="range"
                        min="1" max="10"
                        value={satietyScore}
                        onChange={(e) => setSatietyScore(e.target.value)}
                        className="w-full accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mt-2">
                        <span>Starving</span>
                        <span>Perfect</span>
                        <span>Stuffed</span>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading || isSuccess}
                    className={`mt-4 w-full py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 flex justify-center items-center gap-2 disabled:opacity-80 disabled:scale-100 ${showError ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-500/20'}`}
                >
                    {isLoading ? "Saving..." : isSuccess ? <><CheckCircle2 size={18} /> Logged!</> : showError ? "Fix Macros First" : "Save Daily Log"}
                </button>

            </form>

            {/* Collision Diff Modal */}
            {collisionModalOpen && existingStat && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl flex flex-col items-center">
                        <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-4">
                            <AlertTriangle size={24} />
                        </div>
                        <h2 className="text-lg font-black text-slate-900 text-center mb-2">Override Existing Data?</h2>
                        <p className="text-sm text-slate-500 text-center mb-6">
                            There is already a summary logged for <span className="font-bold">{new Date(existingStat.date).toLocaleDateString()}</span>. Do you want to override? By doing so it will replace the new entry with the old one by deleting the old one and adding the new one.
                        </p>

                        <div className="w-full grid grid-cols-2 gap-4 mb-6 text-sm">
                            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                <h3 className="text-[10px] font-black uppercase text-slate-400 mb-2">Existing</h3>
                                <div className="space-y-1">
                                    <div className="flex justify-between"><span className="text-slate-500">Cals</span> <strong className="line-through opacity-70">{existingStat.calories}</strong></div>
                                    <div className="flex justify-between"><span className="text-slate-500">Pro</span> <strong className="line-through opacity-70">{existingStat.protein}g</strong></div>
                                    <div className="flex justify-between"><span className="text-slate-500">Weight</span> <strong className="line-through opacity-70">{existingStat.weight ? formatWeight(existingStat.weight) : '-'}</strong></div>
                                </div>
                            </div>
                            <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100">
                                <h3 className="text-[10px] font-black uppercase text-indigo-400 mb-2">New</h3>
                                <div className="space-y-1">
                                    <div className="flex justify-between"><span className="text-indigo-600">Cals</span> <strong className="text-indigo-900">{totalCals}</strong></div>
                                    <div className="flex justify-between"><span className="text-indigo-600">Pro</span> <strong className="text-indigo-900">{p}g</strong></div>
                                    <div className="flex justify-between"><span className="text-indigo-600">Weight</span> <strong className="text-indigo-900">{weight || '-'}</strong></div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 w-full">
                            <button onClick={() => setCollisionModalOpen(false)} disabled={isLoading} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-colors disabled:opacity-50">
                                Cancel
                            </button>
                            <button
                                onClick={executeSave}
                                disabled={isLoading}
                                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 flex justify-center items-center"
                            >
                                {isLoading ? "Saving..." : "Override"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
