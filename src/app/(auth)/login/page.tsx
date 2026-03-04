"use client";

import { useState } from "react";
import { ArrowRight, Lock, Mail } from "lucide-react";

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // TODO: Implement Supabase email/password auth
        setTimeout(() => {
            setIsLoading(false);
            // Mock redirect to onboarding
            window.location.href = "/onboarding";
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-6 py-12 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <div className="flex justify-center mb-8">
                    <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center shadow-xl rotate-12">
                        <span className="text-white text-3xl font-black -rotate-12">P&P</span>
                    </div>
                </div>
                <h2 className="mt-10 text-center text-3xl font-black leading-9 tracking-tight text-slate-900">
                    Sign in to your account
                </h2>
                <p className="mt-2 text-center text-sm text-slate-500 font-medium">
                    Start banking those calories today
                </p>
            </div>

            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="email" className="block text-sm font-bold leading-6 text-slate-900">
                            Email address
                        </label>
                        <div className="mt-2 relative">
                            <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                className="block w-full rounded-2xl border-0 py-3.5 pl-10 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 font-medium transition-all"
                                placeholder="you@example.com"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="password" className="block text-sm font-bold leading-6 text-slate-900">
                                Password
                            </label>
                            <div className="text-sm">
                                <a href="#" className="font-bold text-indigo-600 hover:text-indigo-500">
                                    Forgot password?
                                </a>
                            </div>
                        </div>
                        <div className="mt-2 relative">
                            <Lock className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                className="block w-full rounded-2xl border-0 py-3.5 pl-10 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 font-medium transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-3 py-4 text-sm font-bold leading-6 text-white shadow-xl shadow-slate-900/20 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 active:scale-95 transition-all disabled:opacity-70 disabled:scale-100"
                        >
                            {isLoading ? "Signing in..." : "Sign in"}
                            {!isLoading && <ArrowRight size={18} />}
                        </button>
                    </div>
                </form>

                <p className="mt-10 text-center text-sm font-medium text-slate-500">
                    Not a member?{" "}
                    <a href="#" className="font-bold leading-6 text-indigo-600 hover:text-indigo-500">
                        Create an account
                    </a>
                </p>
            </div>
        </div>
    );
}
