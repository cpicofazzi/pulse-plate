"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, TrendingUp, CalendarDays } from "lucide-react";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ComposedChart, Bar, Legend
} from "recharts";

// Mock Historical Data
const mockData = [
    { date: "Mon", weight: 85.5, calories: 1950, satiety: 7 },
    { date: "Tue", weight: 85.3, calories: 2000, satiety: 8 },
    { date: "Wed", weight: 85.1, calories: 1800, satiety: 6 },
    { date: "Thu", weight: 84.9, calories: 2100, satiety: 9 },
    { date: "Fri", weight: 84.8, calories: 1900, satiety: 7 },
    { date: "Sat", weight: 84.8, calories: 2500, satiety: 10 },
    { date: "Sun", weight: 84.6, calories: 2400, satiety: 9 },
];
import { useUnitSystem } from "@/components/UnitProvider";

export default function StatsPage() {
    const { formatWeight, weightLabel } = useUnitSystem();
    const [timeframe, setTimeframe] = useState("7D");

    // Format mock data weights on the fly
    const formattedData = mockData.map(d => ({
        ...d,
        weight: formatWeight(d.weight)
    }));

    return (
        <div className="md:max-w-md mx-auto min-h-screen bg-slate-50 pb-20 pt-10 px-0">

            <header className="flex items-center justify-between mb-8 px-6">
                <Link href="/dashboard" className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-200">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-black tracking-tight text-slate-900">Your Progress</h1>
                <div className="w-10" />
            </header>

            {/* Timeframe Toggle */}
            <div className="px-6 mb-8">
                <div className="bg-slate-200/50 p-1 rounded-2xl flex">
                    {["7D", "30D", "3M", "ALL"].map(opt => (
                        <button
                            key={opt}
                            onClick={() => setTimeframe(opt)}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${timeframe === opt ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>

            {/* Weight Chart */}
            <section className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="px-6 flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                        <TrendingUp size={16} className="text-indigo-600" />
                    </div>
                    <h2 className="text-lg font-black text-slate-900">Weight Trend</h2>
                </div>

                <div className="bg-white py-6 pr-6 pl-2 shadow-sm border-y border-slate-100 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={formattedData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                            <YAxis domain={['dataMin - 1', 'dataMax + 1']} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dx={-10} />
                            <Tooltip
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                                itemStyle={{ color: '#4f46e5' }}
                            />
                            <Line
                                type="monotone"
                                dataKey="weight"
                                stroke="#4f46e5"
                                strokeWidth={4}
                                name={`Weight (${weightLabel})`}
                                dot={{ stroke: '#4f46e5', strokeWidth: 3, r: 4, fill: '#fff' }}
                                activeDot={{ r: 6, fill: '#4f46e5', stroke: '#fff', strokeWidth: 3 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Calories vs Satiety */}
            <section className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="px-6 flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                        <CalendarDays size={16} className="text-orange-500" />
                    </div>
                    <h2 className="text-lg font-black text-slate-900">Calories & Satiety</h2>
                </div>

                <div className="bg-white py-6 pr-6 pl-2 shadow-sm border-y border-slate-100 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={formattedData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                            <YAxis yAxisId="left" domain={[1000, 3000]} hide />
                            <YAxis yAxisId="right" orientation="right" domain={[0, 10]} hide />
                            <Tooltip
                                cursor={{ fill: '#f8fafc' }}
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                            />
                            <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', paddingTop: '10px' }} />
                            <Bar
                                yAxisId="left"
                                dataKey="calories"
                                fill="#cbd5e1"
                                radius={[4, 4, 0, 0]}
                                name="Calories"
                                barSize={20}
                            />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="satiety"
                                stroke="#f97316"
                                name="Satiety (1-10)"
                                strokeWidth={3}
                                dot={{ stroke: '#f97316', strokeWidth: 2, r: 3, fill: '#fff' }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </section>

        </div>
    );
}
