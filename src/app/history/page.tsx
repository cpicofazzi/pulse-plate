"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Edit2, Trash2, Save, X, ChevronDown, ChevronRight, AlertTriangle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchHistory, deleteHistoryItem, updateDailyStat, updateFoodLog, overrideDailyStat } from "@/actions/history";
import { useUnitSystem } from "@/components/UnitProvider";

export default function HistoryPage() {
    const { weightLabel, toKg, formatWeight } = useUnitSystem();
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState<"DAILY" | "FOOD">("DAILY");
    const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>({});

    // Edit State
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingType, setEditingType] = useState<"DAILY" | "FOOD" | null>(null);
    const [editForm, setEditForm] = useState<any>({});

    // Collision State
    const [collisionStat, setCollisionStat] = useState<any>(null);
    const [pendingSaveData, setPendingSaveData] = useState<any>(null);

    const { data, isLoading } = useQuery({
        queryKey: ["history"],
        queryFn: () => fetchHistory("u1"), // Mock User ID
    });

    const deleteMutation = useMutation({
        mutationFn: (variables: { id: string, type: "DAILY" | "FOOD" }) => deleteHistoryItem(variables.id, variables.type),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["history"] })
    });

    const updateDailyMutation = useMutation({
        mutationFn: (variables: { id: string, data: any }) => updateDailyStat(variables.id, variables.data),
        onSuccess: () => {
            setEditingId(null);
            setEditingType(null);
            queryClient.invalidateQueries({ queryKey: ["history"] });
        }
    });

    const overrideMutation = useMutation({
        mutationFn: (variables: { idToUpdate: string, idToDelete: string, data: any }) => overrideDailyStat(variables.idToUpdate, variables.idToDelete, variables.data),
        onSuccess: () => {
            setEditingId(null);
            setEditingType(null);
            setCollisionStat(null);
            setPendingSaveData(null);
            queryClient.invalidateQueries({ queryKey: ["history"] });
        }
    });

    const updateFoodMutation = useMutation({
        mutationFn: (variables: { id: string, data: any }) => updateFoodLog(variables.id, variables.data),
        onSuccess: () => {
            setEditingId(null);
            setEditingType(null);
            queryClient.invalidateQueries({ queryKey: ["history"] });
        }
    });

    const startEdit = (stat: any, type: "DAILY" | "FOOD") => {
        setEditingId(stat.id);
        setEditingType(type);
        setEditForm({
            ...stat,
            weight: stat.weight ? formatWeight(stat.weight).toString() : ""
        });
    };

    const handleSaveEdit = () => {
        if (editingType === "DAILY") {
            const formattedData = {
                ...editForm,
                weight: editForm.weight ? toKg(Number(editForm.weight)) : null,
                calories: Number(editForm.calories),
                protein: Number(editForm.protein),
                carbs: Number(editForm.carbs),
                fat: Number(editForm.fat),
                alcohol: Number(editForm.alcohol),
                satietyScore: Number(editForm.satietyScore),
                date: new Date(editForm.date).toISOString() // Ensure standard ISO format
            };

            // Collision check: Is there already a stat for this day that is NOT the currently editing one?
            const clash = data?.dailyStats.find((s: any) =>
                new Date(s.date).toLocaleDateString() === new Date(formattedData.date).toLocaleDateString() && s.id !== editingId
            );

            if (clash) {
                setCollisionStat(clash);
                setPendingSaveData(formattedData);
                return;
            }

            updateDailyMutation.mutate({ id: editingId!, data: formattedData });
        } else if (editingType === "FOOD") {
            const formattedData = {
                ...editForm,
                calories: Number(editForm.calories),
                protein: Number(editForm.protein),
                carbs: Number(editForm.carbs),
                fat: Number(editForm.fat),
                alcohol: Number(editForm.alcohol),
            };
            updateFoodMutation.mutate({ id: editingId!, data: formattedData });
        }
    };

    const toggleDateExpansion = (dateStr: string) => {
        setExpandedDates(prev => ({ ...prev, [dateStr]: !prev[dateStr] }));
    };

    // Group food logs by date
    const groupedFoodLogs = data?.foodLogs ? data.foodLogs.reduce((acc: any, log: any) => {
        const dateStr = new Date(log.timestamp).toLocaleDateString();
        if (!acc[dateStr]) acc[dateStr] = [];
        acc[dateStr].push(log);
        return acc;
    }, {}) : {};

    if (isLoading || !data) {
        return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>;
    }

    return (
        <div className="md:max-w-md mx-auto min-h-screen bg-slate-50 pb-20 pt-10 px-0">

            <header className="flex items-center justify-between mb-8 px-6">
                <Link href="/dashboard" className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-200">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <Clock className="text-indigo-500" size={24} /> History
                </h1>
                <div className="w-10" />
            </header>

            {/* Tabs */}
            <div className="px-6 mb-6">
                <div className="bg-slate-200/50 p-1.5 rounded-2xl flex">
                    <button
                        onClick={() => setActiveTab("DAILY")}
                        className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === "DAILY" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        Daily Summaries
                    </button>
                    <button
                        onClick={() => setActiveTab("FOOD")}
                        className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === "FOOD" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        Food Logs
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 space-y-4">
                {activeTab === "DAILY" ? (
                    data.dailyStats.map((stat) => (
                        <div key={stat.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 relative overflow-hidden">

                            {editingId === stat.id ? (
                                // Edit Mode
                                <div className="space-y-3 relative z-20">
                                    <div className="flex justify-between items-center mb-2 border-b border-slate-100 pb-2">
                                        <span className="font-bold text-sm text-slate-900">Edit Log</span>
                                        <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                                    </div>

                                    <label className="font-bold text-xs text-slate-500 mb-2 block">Date
                                        <input type="date" value={new Date(editForm.date || Date.now()).toISOString().split('T')[0]}
                                            onChange={e => setEditForm({ ...editForm, date: e.target.value })}
                                            className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                    </label>

                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <label className="font-bold text-slate-500">Weight ({weightLabel})
                                            <input type="number" step="0.1" value={editForm.weight} onChange={e => setEditForm({ ...editForm, weight: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                        </label>
                                        <label className="font-bold text-slate-500">Calories
                                            <input type="number" value={editForm.calories} onChange={e => setEditForm({ ...editForm, calories: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                        </label>
                                        <label className="font-bold text-slate-500">Protein (g)
                                            <input type="number" value={editForm.protein} onChange={e => setEditForm({ ...editForm, protein: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                        </label>
                                        <label className="font-bold text-slate-500">Alcohol (g)
                                            <input type="number" value={editForm.alcohol} onChange={e => setEditForm({ ...editForm, alcohol: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                        </label>
                                        <label className="font-bold text-slate-500 col-span-2">Satiety Score ({editForm.satietyScore || 5}/10)
                                            <input type="range" min="1" max="10" value={editForm.satietyScore || 5}
                                                onChange={e => setEditForm({ ...editForm, satietyScore: e.target.value })}
                                                className="mt-2 w-full accent-indigo-600 block" />
                                        </label>
                                    </div>
                                    <button onClick={handleSaveEdit} className="w-full mt-2 bg-indigo-600 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all">
                                        <Save size={16} /> Save Changes
                                    </button>
                                </div>
                            ) : (
                                // View Mode
                                <>
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{new Date(stat.date).toLocaleDateString()}</div>
                                            <div className="flex items-baseline gap-2 mt-0.5">
                                                <div className="text-xl font-black text-slate-900">{stat.calories} <span className="text-sm text-slate-400">kcal</span></div>
                                                {stat.weight && (
                                                    <div className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                                                        {formatWeight(stat.weight)} {weightLabel}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex gap-1.5">
                                            <button onClick={() => startEdit(stat, "DAILY")} className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Edit2 size={14} /></button>
                                            <button onClick={() => deleteMutation.mutate({ id: stat.id, type: "DAILY" })} className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={14} /></button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-4 gap-2 border-t border-slate-50 pt-3">
                                        <div className="text-center">
                                            <p className="text-[10px] uppercase font-bold text-slate-400">PRO</p>
                                            <p className="text-sm font-bold text-slate-700">{stat.protein}g</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] uppercase font-bold text-slate-400">CARB</p>
                                            <p className="text-sm font-bold text-slate-700">{stat.carbs}g</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] uppercase font-bold text-slate-400">FAT</p>
                                            <p className="text-sm font-bold text-slate-700">{stat.fat}g</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] uppercase font-bold text-slate-400">ALC</p>
                                            <p className="text-sm font-bold text-amber-500">{stat.alcohol}g</p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    ))
                ) : (
                    Object.entries(groupedFoodLogs).map(([dateStr, logs]: [string, any]) => (
                        <div key={dateStr} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            <button
                                onClick={() => toggleDateExpansion(dateStr)}
                                className="w-full px-4 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                            >
                                <span className="font-bold text-slate-900">{dateStr}</span>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-bold text-slate-400">{logs.length} entries</span>
                                    {expandedDates[dateStr] ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronRight size={18} className="text-slate-400" />}
                                </div>
                            </button>

                            {expandedDates[dateStr] && (
                                <div className="border-t border-slate-100 p-2 space-y-2 bg-slate-50/50">
                                    {logs.map((log: any) => (
                                        <div key={log.id} className="bg-white rounded-xl p-3 border border-slate-100">
                                            {editingId === log.id && editingType === "FOOD" ? (
                                                <div className="space-y-3">
                                                    <div className="flex justify-between items-center mb-2 border-b border-slate-100 pb-2">
                                                        <span className="font-bold text-sm text-slate-900">Edit Meal</span>
                                                        <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                                                    </div>
                                                    <label className="font-bold text-xs text-slate-500 mb-2 block">Name
                                                        <input type="text" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                                    </label>
                                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                                        <label className="font-bold text-slate-500">Calories
                                                            <input type="number" value={editForm.calories} onChange={e => setEditForm({ ...editForm, calories: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                                        </label>
                                                        <label className="font-bold text-slate-500">Protein (g)
                                                            <input type="number" value={editForm.protein} onChange={e => setEditForm({ ...editForm, protein: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                                        </label>
                                                        <label className="font-bold text-slate-500">Carbs (g)
                                                            <input type="number" value={editForm.carbs} onChange={e => setEditForm({ ...editForm, carbs: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                                        </label>
                                                        <label className="font-bold text-slate-500">Fat (g)
                                                            <input type="number" value={editForm.fat} onChange={e => setEditForm({ ...editForm, fat: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                                        </label>
                                                        <label className="font-bold text-slate-500 col-span-2">Alcohol (g)
                                                            <input type="number" value={editForm.alcohol} onChange={e => setEditForm({ ...editForm, alcohol: e.target.value })} className="mt-1 w-full rounded-lg border-2 border-slate-100 bg-slate-50 p-2 outline-none font-bold text-slate-900" />
                                                        </label>
                                                    </div>
                                                    <button onClick={handleSaveEdit} className="w-full mt-2 bg-indigo-600 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all">
                                                        <Save size={16} /> Save Changes
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <h3 className="font-bold text-slate-900 text-sm">{log.name}</h3>
                                                        <p className="text-xs font-medium text-slate-500 mt-0.5">
                                                            {log.calories} kcal <span className="text-slate-300 mx-1">•</span>
                                                            <span className="text-indigo-600 text-[10px] uppercase font-bold tracking-wider">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-1.5 shrink-0">
                                                        <button onClick={() => startEdit(log, "FOOD")} className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Edit2 size={14} /></button>
                                                        <button onClick={() => deleteMutation.mutate({ id: log.id, type: "FOOD" })} className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={14} /></button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))
                )}

                {((activeTab === "DAILY" && data.dailyStats.length === 0) || (activeTab === "FOOD" && data.foodLogs.length === 0)) && (
                    <div className="text-center py-10 text-slate-400 font-medium text-sm">
                        No history found.
                    </div>
                )}
            </div>

            {/* Collision Diff Modal */}
            {collisionStat && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl flex flex-col items-center">
                        <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-4">
                            <AlertTriangle size={24} />
                        </div>
                        <h2 className="text-lg font-black text-slate-900 text-center mb-2">Override Existing Data?</h2>
                        <p className="text-sm text-slate-500 text-center mb-6">
                            There is already a summary logged for <span className="font-bold">{new Date(collisionStat.date).toLocaleDateString()}</span>. Proceeding will overwrite the old data.
                        </p>

                        <div className="w-full grid grid-cols-2 gap-4 mb-6 text-sm">
                            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                <h3 className="text-[10px] font-black uppercase text-slate-400 mb-2">Existing</h3>
                                <div className="space-y-1">
                                    <div className="flex justify-between"><span className="text-slate-500">Cals</span> <strong className="line-through opacity-70">{collisionStat.calories}</strong></div>
                                    <div className="flex justify-between"><span className="text-slate-500">Pro</span> <strong className="line-through opacity-70">{collisionStat.protein}g</strong></div>
                                    <div className="flex justify-between"><span className="text-slate-500">Weight</span> <strong className="line-through opacity-70">{collisionStat.weight ? formatWeight(collisionStat.weight) : '-'}</strong></div>
                                </div>
                            </div>
                            <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100">
                                <h3 className="text-[10px] font-black uppercase text-indigo-400 mb-2">New</h3>
                                <div className="space-y-1">
                                    <div className="flex justify-between"><span className="text-indigo-600">Cals</span> <strong className="text-indigo-900">{pendingSaveData?.calories}</strong></div>
                                    <div className="flex justify-between"><span className="text-indigo-600">Pro</span> <strong className="text-indigo-900">{pendingSaveData?.protein}g</strong></div>
                                    <div className="flex justify-between"><span className="text-indigo-600">Weight</span> <strong className="text-indigo-900">{pendingSaveData?.weight ? formatWeight(pendingSaveData.weight) : '-'}</strong></div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 w-full">
                            <button onClick={() => setCollisionStat(null)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-colors">
                                Cancel
                            </button>
                            <button
                                onClick={() => overrideMutation.mutate({ idToUpdate: editingId!, idToDelete: collisionStat.id, data: pendingSaveData })}
                                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors"
                            >
                                Override
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
