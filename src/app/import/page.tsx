"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, UploadCloud, FileText, CheckCircle2, Sparkles, AlertCircle } from "lucide-react";
import { processSmartImport } from "@/actions/smartImport";

export default function ImportPage() {
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<{ count: number } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setResult(null);
            setError(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setIsProcessing(true);
        setError(null);

        try {
            // Very basic text extraction for prototype. 
            // In production, libraries like pdf-parse would handle PDFs in a separate Next.js API route.
            const text = await file.text();

            const response = await processSmartImport(text, "u1"); // Mock user 'u1'

            if (response.success && response.count !== undefined) {
                setResult({ count: response.count });
            } else {
                setError(response.error || "Failed to process the file.");
            }
        } catch (err) {
            setError("Failed to read the document.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="md:max-w-md mx-auto min-h-screen bg-slate-900 text-white pb-20 pt-10 px-6 relative overflow-hidden">

            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

            <header className="flex items-center justify-between mb-10 relative z-10">
                <Link href="/dashboard" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md transition-colors hover:bg-white/20">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-black tracking-tight">Smart Import</h1>
                <div className="w-10" />
            </header>

            <div className="relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                        <Sparkles size={24} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-black tracking-tight">AI Data Sync</h2>
                </div>
                <p className="text-slate-400 font-medium mb-10 leading-relaxed text-sm">
                    Have old logs in MyFitnessPal or a custom spreadsheet? Upload a CSV or PDF export. Our AI will automatically extract your historical entries and backfill your database.
                </p>

                {/* Upload Area */}
                {!result ? (
                    <div className="mb-6">
                        <label
                            htmlFor="file-upload"
                            className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-3xl cursor-pointer transition-all ${file ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-700 bg-slate-800 hover:bg-slate-700/50 hover:border-slate-500'}`}
                        >
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                {file ? (
                                    <FileText className="w-10 h-10 text-emerald-400 mb-3" />
                                ) : (
                                    <UploadCloud className="w-10 h-10 text-slate-400 mb-3" />
                                )}
                                <p className="mb-2 text-sm font-bold text-slate-300">
                                    {file ? file.name : <><span className="text-emerald-400">Click to upload</span> or drag and drop</>}
                                </p>
                                <p className="text-xs text-slate-500 font-medium">CSV, TXT, or PDF</p>
                            </div>
                            <input
                                id="file-upload"
                                type="file"
                                className="hidden"
                                accept=".csv, .txt, .pdf"
                                onChange={handleFileChange}
                            />
                        </label>

                        {error && (
                            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3">
                                <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={16} />
                                <p className="text-xs font-semibold text-red-200 leading-relaxed">{error}</p>
                            </div>
                        )}

                        <button
                            onClick={handleUpload}
                            disabled={!file || isProcessing}
                            className="mt-6 w-full py-4 rounded-2xl font-black text-lg transition-all shadow-xl active:scale-95 flex justify-center items-center gap-2 bg-emerald-500 text-slate-900 hover:bg-emerald-400 disabled:opacity-50 disabled:scale-100 disabled:bg-slate-700 disabled:text-slate-400"
                        >
                            {isProcessing ? (
                                <span className="flex items-center gap-2 animate-pulse">
                                    Analyzing Document... <Sparkles size={20} className="animate-spin" />
                                </span>
                            ) : (
                                "Run Data Sync"
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="bg-slate-800 border border-emerald-500/30 rounded-3xl p-8 flex flex-col items-center text-center animate-in zoom-in-95 duration-500">
                        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle2 size={32} className="text-emerald-400" />
                        </div>
                        <h3 className="text-xl font-black text-white mb-2">Sync Complete!</h3>
                        <p className="text-sm text-slate-400 font-medium mb-8">
                            Successfully extracted and injected <span className="text-emerald-400 font-bold">{result.count}</span> daily logs into your Calorie Bank database.
                        </p>
                        <Link href="/stats" className="w-full bg-white text-slate-900 py-3 rounded-2xl font-bold active:scale-95 transition-transform flex items-center justify-center">
                            View Updated Stats
                        </Link>
                    </div>
                )}

            </div>
        </div>
    );
}
