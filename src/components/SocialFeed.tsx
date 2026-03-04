"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Heart, MessageCircle, ArrowUpRight } from "lucide-react";
// Mock Supabase client
// import { supabase } from "@/lib/supabase";

interface FeedItem {
    id: string;
    userId: string;
    userName: string;
    avatarUrl?: string;
    type: "STREAK" | "GOAL_MET" | "BANKED_CALORIES";
    content: string; // Zero-knowledge text (e.g. "Hit 100% of their goal!")
    timestamp: string;
    hypesCount: number;
    hasHyped: boolean; // Did the current user hype this?
}

// Mock initial fetch
const fetchFeed = async (): Promise<FeedItem[]> => {
    return [
        {
            id: "f1",
            userId: "u2",
            userName: "Alex R.",
            type: "STREAK",
            content: "Tracked for 5 days in a row! 🔥",
            timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            hypesCount: 3,
            hasHyped: false,
        },
        {
            id: "f2",
            userId: "u3",
            userName: "Sam K.",
            type: "BANKED_CALORIES",
            content: "Banked calories for the weekend! 🍕",
            timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
            hypesCount: 12,
            hasHyped: true,
        },
    ];
};

export function SocialFeed({ currentUserId }: { currentUserId: string }) {
    const queryClient = useQueryClient();

    const { data: feedData, isLoading } = useQuery({
        queryKey: ["socialFeed"],
        queryFn: fetchFeed,
    });

    // Mock Supabase Realtime Subscription setup
    useEffect(() => {
        /*
        const channel = supabase
          .channel('public:feed_items')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'feed_items' }, payload => {
            queryClient.setQueryData(['socialFeed'], (old: FeedItem[] | undefined) => {
              if (!old) return [payload.new];
              return [payload.new, ...old];
            });
          })
          .subscribe();
        return () => { supabase.removeChannel(channel); };
        */
    }, [queryClient]);

    // Optimistic Mutation for "Hyping" a post
    const hypeMutation = useMutation({
        mutationFn: async ({ feedId, isHyping }: { feedId: string; isHyping: boolean }) => {
            // Simulate network delay
            await new Promise((res) => setTimeout(res, 500));
            // In reality: await supabase.from('hypes').insert/delete(...)
            return { feedId, isHyping };
        },
        // Optimistic Update Pattern
        onMutate: async ({ feedId, isHyping }) => {
            await queryClient.cancelQueries({ queryKey: ["socialFeed"] });
            const previousFeed = queryClient.getQueryData<FeedItem[]>(["socialFeed"]);

            queryClient.setQueryData<FeedItem[]>(["socialFeed"], (old) => {
                if (!old) return old;
                return old.map((item) => {
                    if (item.id === feedId) {
                        return {
                            ...item,
                            hasHyped: isHyping,
                            hypesCount: item.hypesCount + (isHyping ? 1 : -1),
                        };
                    }
                    return item;
                });
            });

            return { previousFeed };
        },
        onError: (err, variables, context) => {
            // Rollback on error
            if (context?.previousFeed) {
                queryClient.setQueryData(["socialFeed"], context.previousFeed);
            }
            console.error("Failed to hype:", err);
        },
        onSettled: () => {
            // Invalidate to ensure background sync
            // queryClient.invalidateQueries({ queryKey: ["socialFeed"] });
        },
    });

    const handleHype = (item: FeedItem) => {
        // 0ms perceived latency execution
        hypeMutation.mutate({ feedId: item.id, isHyping: !item.hasHyped });
    };

    if (isLoading || !feedData) {
        return (
            <div className="flex flex-col gap-4 p-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white p-4 rounded-2xl h-32 w-full border border-slate-100" />
                ))}
            </div>
        );
    }

    return (
        <div className="md:max-w-md mx-auto min-h-screen bg-gray-50 p-4 pb-24">
            <div className="flex items-center justify-between mb-6 px-2 pt-4">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Pulse</h1>
                <button className="bg-white text-slate-900 border border-slate-200 px-4 py-2 rounded-full text-sm font-bold shadow-sm flex items-center gap-1">
                    Add Friend <ArrowUpRight size={14} />
                </button>
            </div>

            <div className="flex flex-col gap-4">
                {feedData.map((item) => (
                    <article
                        key={item.id}
                        className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shrink-0">
                                {item.userName.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-900">{item.userName}</h3>
                                <p className="text-xs text-slate-400 font-medium">
                                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>

                        <p className="text-slate-700 font-medium mb-4">{item.content}</p>

                        <div className="flex items-center gap-6 border-t border-slate-50 pt-3 mt-2">
                            <button
                                onClick={() => handleHype(item)}
                                className={`flex items-center gap-1.5 transition-colors ${item.hasHyped ? "text-red-500" : "text-slate-400 hover:text-red-500"
                                    }`}
                            >
                                <Heart
                                    size={18}
                                    className={item.hasHyped ? "fill-red-500 transform scale-110 transition-transform" : ""}
                                />
                                <span className="text-sm font-bold">{item.hypesCount} Hypes</span>
                            </button>

                            <button className="flex items-center gap-1.5 text-slate-400 hover:text-indigo-500 transition-colors">
                                <MessageCircle size={18} />
                                <span className="text-sm font-bold">Reply</span>
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}
