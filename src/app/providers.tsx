"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { UnitProvider } from "@/components/UnitProvider";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(() => new QueryClient());

    return (
        <QueryClientProvider client={queryClient}>
            <UnitProvider>
                {children}
            </UnitProvider>
        </QueryClientProvider>
    );
}
