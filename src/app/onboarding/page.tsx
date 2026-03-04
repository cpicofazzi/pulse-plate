"use client";

import { useState } from "react";
import { ArrowRight, Activity, CalendarDays, CheckCircle2 } from "lucide-react";
// import { saveOnboardingStats } from "@/actions/user";
import { useUnitSystem } from "@/components/UnitProvider";

export default function OnboardingPage() {
    const { weightLabel, heightLabel, toKg, toCm } = useUnitSystem();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);

    // Form State
    const [gender, setGender] = useState<"MALE" | "FEMALE">("MALE");
    const [age, setAge] = useState("");
    const [height, setHeight] = useState("");
    const [weight, setWeight] = useState("");
    const [goalWeight, setGoalWeight] = useState("");
    const [activity, setActivity] = useState("SEDENTARY");
    const [bufferDays, setBufferDays] = useState<string[]>([]);
    const [extraCalories, setExtraCalories] = useState("1000");

    const handleNext = () => setStep((s) => s + 1);

    const handleSubmit = async () => {
        setIsLoading(true);
        // Mock save
        /*
        await saveOnboardingStats({
          gender, age: Number(age), heightCm: toCm(Number(height)), 
          weightKg: toKg(Number(weight)), goalWeightKg: toKg(Number(goalWeight)),
          activityLevel: activity, bufferDays, 
          bufferConfig: { extraCalories: Number(extraCalories) }
        });
        */
        setTimeout(() => {
            setIsLoading(false);
            window.location.href = "/dashboard";
        }, 1500);
    };

    const toggleBufferDay = (day: string) => {
        setBufferDays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-6 py-12">
            <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-slate-100">

                {/* Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2 mb-8">
                    <div
                        className="bg-slate-900 h-2 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${(step / 3) * 100}%` }}
                    />
                </div>

                {step === 1 && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-2xl font-black text-slate-900 mb-2">The Basics</h2>
                        <p className="text-sm font-medium text-slate-500 mb-6">
                            We need your stats to calculate your exact caloric needs.
                        </p>

                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setGender("MALE")}
                                    className={`flex-1 py-4 rounded-2xl border-2 font-bold transition-all ${gender === "MALE" ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-500 hover:border-slate-300"}`}
                                >Male</button>
                                <button
                                    onClick={() => setGender("FEMALE")}
                                    className={`flex-1 py-4 rounded-2xl border-2 font-bold transition-all ${gender === "FEMALE" ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-500 hover:border-slate-300"}`}
                                >Female</button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-900 uppercase">Age</label>
                                    <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="mt-1 w-full rounded-xl border-slate-200 bg-slate-50 py-3 px-4 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" placeholder="Years" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-900 uppercase">Height ({heightLabel})</label>
                                    <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className="mt-1 w-full rounded-xl border-slate-200 bg-slate-50 py-3 px-4 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" placeholder={heightLabel} />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-900 uppercase">Current Weight ({weightLabel})</label>
                                    <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="mt-1 w-full rounded-xl border-slate-200 bg-slate-50 py-3 px-4 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" placeholder={weightLabel} />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-900 uppercase">Goal Weight ({weightLabel})</label>
                                    <input type="number" value={goalWeight} onChange={(e) => setGoalWeight(e.target.value)} className="mt-1 w-full rounded-xl border-slate-200 bg-slate-50 py-3 px-4 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" placeholder={weightLabel} />
                                </div>
                            </div>

                            <button onClick={handleNext} className="w-full mt-6 flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-2xl font-bold shadow-lg shadow-slate-900/20 active:scale-95 transition-all">
                                Continue <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-2xl font-black text-slate-900 mb-2 flex items-center gap-2">
                            <Activity className="text-indigo-500" /> Activity Level
                        </h2>
                        <p className="text-sm font-medium text-slate-500 mb-6">
                            How active are you on a day-to-day basis?
                        </p>

                        <div className="space-y-3">
                            {[
                                { id: "SEDENTARY", label: "Sedentary", desc: "Little to no exercise" },
                                { id: "LIGHTLY_ACTIVE", label: "Lightly Active", desc: "Light exercise 1-3 days/week" },
                                { id: "MODERATELY_ACTIVE", label: "Moderately Active", desc: "Moderate exercise 3-5 days/week" },
                                { id: "VERY_ACTIVE", label: "Very Active", desc: "Heavy exercise 6-7 days/week" }
                            ].map((lvl) => (
                                <button
                                    key={lvl.id}
                                    onClick={() => setActivity(lvl.id)}
                                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${activity === lvl.id ? "border-indigo-500 bg-indigo-50 ring-4 ring-indigo-500/10" : "border-slate-100 bg-white hover:border-slate-200"}`}
                                >
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <div className="font-bold text-slate-900">{lvl.label}</div>
                                            <div className="text-xs font-medium text-slate-500">{lvl.desc}</div>
                                        </div>
                                        {activity === lvl.id && <CheckCircle2 className="text-indigo-500" size={20} />}
                                    </div>
                                </button>
                            ))}

                            <button onClick={handleNext} className="w-full mt-6 flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-2xl font-bold shadow-lg shadow-slate-900/20 active:scale-95 transition-all">
                                Continue <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-2xl font-black text-slate-900 mb-2 flex items-center gap-2">
                            <CalendarDays className="text-orange-500" /> Calorie Banking
                        </h2>
                        <p className="text-sm font-medium text-slate-500 mb-6">
                            Which days do you want to save extra calories for?
                        </p>

                        <div className="flex flex-wrap gap-2 mb-6">
                            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => {
                                const isSelected = bufferDays.includes(day);
                                return (
                                    <button
                                        key={day}
                                        onClick={() => toggleBufferDay(day)}
                                        className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${isSelected ? "border-orange-500 bg-orange-500 text-white shadow-md shadow-orange-500/20" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        {day}
                                    </button>
                                );
                            })}
                        </div>

                        {bufferDays.length > 0 && (
                            <div className="animate-in fade-in mb-6 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                                <label className="text-sm font-bold text-orange-900 block mb-1">Total Extra Calories to Bank</label>
                                <p className="text-xs text-orange-700 font-medium mb-3">This amount will be split among your selected buffer days.</p>
                                <input
                                    type="number"
                                    value={extraCalories}
                                    onChange={(e) => setExtraCalories(e.target.value)}
                                    className="w-full rounded-xl border-orange-200 bg-white py-3 px-4 text-orange-900 outline-none focus:ring-2 focus:ring-orange-500 font-bold"
                                />
                            </div>
                        )}

                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="w-full flex flex-col items-center justify-center gap-1 bg-gradient-to-tr from-indigo-600 to-purple-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-indigo-500/30 active:scale-95 transition-all disabled:opacity-70 disabled:scale-100"
                        >
                            {isLoading ? (
                                <span>Generating Your Plan...</span>
                            ) : (
                                <>
                                    <span className="flex items-center gap-2">Complete Setup <CheckCircle2 size={18} /></span>
                                </>
                            )}
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}
