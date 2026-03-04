"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Flame, Info, TrendingUp, ChevronLeft, ChevronRight, Scale } from "lucide-react";
import { useUnitSystem } from "./UnitProvider";
import { getDashboardData } from "@/actions/dashboard";
import { format, addDays, subDays, startOfWeek, subWeeks, addWeeks, isSameDay } from "date-fns";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export function Dashboard() {
    const { toggleSystem, system, formatWeight, weightLabel } = useUnitSystem();
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Generate days for the selected week
    const weekDays = useMemo(() => {
        const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
        return Array.from({ length: 7 }).map((_, i) => addDays(start, i));
    }, [selectedDate]);

    const { data, isLoading } = useQuery({
        queryKey: ["dashboardData", selectedDate.toISOString()],
        queryFn: () => getDashboardData("u1", selectedDate.toISOString()),
    });

    // Calculate gauge parameters
    const progress = useMemo(() => {
        if (!data) return 0;
        return Math.min(100, Math.round((data.consumed / data.goal) * 100));
    }, [data]);

    const dashOffset = useMemo(() => {
        const circumference = 2 * Math.PI * 45; // r=45
        return circumference - (progress / 100) * circumference;
    }, [progress]);

    if (isLoading || !data) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4">
                <div className="flex flex-col items-center gap-2 animate-pulse">
                    <div className="w-16 h-16 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin" />
                    <p className="text-sm text-gray-500 font-medium">Loading your bank...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="md:max-w-md mx-auto min-h-screen bg-gray-50 pb-20">
            <header className="px-6 pt-10 pb-6 bg-white shrink-0 rounded-b-3xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] mb-6 z-10 relative">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Today</h1>
                        <p className="text-sm text-slate-500 font-medium">Calorie Banking</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={toggleSystem} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 transition-colors hover:bg-slate-200" title="Toggle Units">
                            <span className="text-xs font-bold uppercase">{system === 'metric' ? 'KG' : 'LB'}</span>
                        </button>
                        <Link href="/stats" className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 transition-colors hover:bg-indigo-100">
                            <TrendingUp size={20} />
                        </Link>
                        <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
                            <Flame size={20} className="fill-orange-500 text-orange-500" />
                        </button>
                    </div>
                </div>

                {/* Unified Date/Week Navigation */}
                <div className="flex flex-col items-center mb-6">
                    {/* Quick Jump Month Picker */}
                    <div className="relative mb-3 inline-block">
                        <span className="font-bold text-slate-700 bg-slate-100 px-4 py-1.5 rounded-full text-sm uppercase tracking-wide inline-flex items-center gap-2 pointer-events-none">
                            {format(selectedDate, 'MMMM yyyy')} <ChevronRight size={14} className="rotate-90" />
                        </span>
                        <input
                            type="month"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            value={format(selectedDate, 'yyyy-MM')}
                            onChange={(e) => {
                                if (e.target.value) {
                                    const [y, m] = e.target.value.split('-');
                                    setSelectedDate(new Date(parseInt(y), parseInt(m) - 1, 1));
                                }
                            }}
                        />
                    </div>

                    {/* Horizontal Date Nav */}
                    <div className="flex items-center justify-between w-full">
                        <button onClick={() => setSelectedDate(curr => subWeeks(curr, 1))} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400">
                            <ChevronLeft size={20} />
                        </button>
                        {weekDays.map(date => {
                            const isSelected = isSameDay(date, selectedDate);
                            const isToday = isSameDay(date, new Date());
                            return (
                                <button
                                    key={date.toISOString()}
                                    onClick={() => setSelectedDate(date)}
                                    className={`flex flex-col items-center p-2 rounded-2xl min-w-[3rem] transition-colors ${isSelected ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'hover:bg-slate-50 text-slate-600'}`}
                                >
                                    <span className={`text-[10px] uppercase font-bold ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                                        {format(date, 'EEE')}
                                    </span>
                                    <span className={`text-sm font-black mt-1 ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                                        {format(date, 'd')}
                                    </span>
                                    {isToday && <div className={`w-1 h-1 rounded-full mt-1 ${isSelected ? 'bg-white' : 'bg-indigo-600'}`} />}
                                </button>
                            );
                        })}
                        <button onClick={() => setSelectedDate(curr => addWeeks(curr, 1))} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400">
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>

                {/* Circular Progress Gauge */}
                <div className="flex justify-center items-center relative py-4">
                    <svg className="w-48 h-48 transform -rotate-90">
                        {/* Background Circle */}
                        <circle
                            cx="96"
                            cy="96"
                            r="45"
                            stroke="currentColor"
                            strokeWidth="6"
                            fill="transparent"
                            className="text-slate-100"
                        />
                        {/* Progress Circle */}
                        <circle
                            cx="96"
                            cy="96"
                            r="45"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 45}
                            strokeDashoffset={dashOffset}
                            strokeLinecap="round"
                            className="text-blue-600 transition-all duration-1000 ease-in-out"
                        />
                    </svg>

                    <div className="absolute flex flex-col items-center justify-center text-center">
                        <span className="text-4xl font-black text-slate-900 tracking-tighter">
                            {data.goal - data.consumed}
                        </span>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Left</span>
                    </div>
                </div>

                <div className="flex justify-between items-center px-4 mt-2">
                    <div className="text-center">
                        <p className="text-xs text-slate-400 font-bold uppercase">Eaten</p>
                        <p className="text-lg font-bold text-slate-800">{data.consumed}</p>
                    </div>
                    <div className="w-[1px] h-8 bg-slate-200" />
                    <div className="text-center">
                        <p className="text-xs text-slate-400 font-bold uppercase">Budget</p>
                        <p className="text-lg font-bold text-slate-800">{data.goal}</p>
                    </div>
                </div>
            </header>

            {/* Goal Projection Graph */}
            <section className="px-6 mb-6">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                    <div className="flex flex-col mb-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <TrendingUp size={18} className="text-indigo-500" />
                                Goal Projection
                            </h2>
                            <Info size={16} className="text-slate-400" />
                        </div>
                        <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wide">
                            Week of {format(startOfWeek(selectedDate, { weekStartsOn: 1 }), 'MMM d, yyyy')}
                        </span>
                    </div>

                    <div className="relative h-40 w-full mt-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.projectionData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} dy={10} />
                                <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#cbd5e1' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontWeight: 'bold', fontSize: '12px' }}
                                    formatter={(val: any) => [`${formatWeight(val)} ${weightLabel}`, null]}
                                />

                                {/* Shadow Plot (Recalculated Projection based on that week's data) */}
                                <Line
                                    type="monotone"
                                    dataKey="projected"
                                    stroke="#cbd5e1"
                                    strokeWidth={3}
                                    strokeDasharray="5 5"
                                    dot={false}
                                    name="Projected"
                                />
                                {/* Actual Static History */}
                                <Line
                                    type="monotone"
                                    dataKey="actual"
                                    stroke="#4f46e5"
                                    strokeWidth={4}
                                    dot={{ stroke: '#4f46e5', strokeWidth: 2, r: 4, fill: '#fff' }}
                                    activeDot={{ r: 6, fill: '#4f46e5', stroke: '#fff', strokeWidth: 3 }}
                                    name="Actual Logged"
                                    connectNulls
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">Predicted Weight</span>
                        <div className="flex items-baseline gap-1">
                            <span className="text-lg font-black text-slate-800">{formatWeight(data.projectedEndOfWeek)}</span>
                            <span className="text-xs font-bold text-slate-400">{weightLabel}</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Actions Placeholder */}
            <div className="px-6 flex gap-4 mb-4">
                <Link href="/log-day" className="flex-1 bg-slate-900 text-white rounded-2xl py-4 font-bold shadow-lg shadow-slate-900/20 active:scale-95 transition-transform flex items-center justify-center">
                    Log Day
                </Link>
                <Link href="/ai-kitchen" className="flex-1 bg-white text-slate-900 border border-slate-200 rounded-2xl py-4 font-bold shadow-sm active:scale-95 transition-transform flex items-center justify-center">
                    AI Kitchen
                </Link>
            </div>

            <div className="px-6 flex justify-between items-center text-sm font-bold text-slate-400">
                <Link href="/history" className="hover:text-indigo-500 transition-colors flex items-center gap-1">
                    View History
                </Link>
                <Link href="/import" className="hover:text-indigo-500 transition-colors">
                    Smart Import
                </Link>
            </div>
        </div>
    );
}
