"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type UnitSystem = "metric" | "imperial";

interface UnitContextType {
    system: UnitSystem;
    toggleSystem: () => void;
    weightLabel: string;
    heightLabel: string;
    formatWeight: (kg: number) => number; // Returns lbs if imperial
    formatHeight: (cm: number) => number; // Returns inches if imperial (for simple implementation)
    toKg: (displayedWeight: number) => number; // Converts input (lbs or kg) back to kg for DB
    toCm: (displayedHeight: number) => number; // Converts input (inches or cm) back to cm for DB
}

const UnitContext = createContext<UnitContextType | undefined>(undefined);

export function UnitProvider({ children }: { children: React.ReactNode }) {
    const [system, setSystem] = useState<UnitSystem>("metric");

    useEffect(() => {
        const saved = localStorage.getItem("pulsePlateUnitSystem");
        if (saved === "metric" || saved === "imperial") {
            setSystem(saved);
        }
    }, []);

    const toggleSystem = () => {
        setSystem((prev) => {
            const next = prev === "metric" ? "imperial" : "metric";
            localStorage.setItem("pulsePlateUnitSystem", next);
            return next;
        });
    };

    const weightLabel = system === "metric" ? "kg" : "lbs";
    const heightLabel = system === "metric" ? "cm" : "in";

    const formatWeight = (kg: number) => {
        if (system === "metric") return Math.round(kg * 10) / 10;
        return Math.round((kg * 2.20462) * 10) / 10;
    };

    const formatHeight = (cm: number) => {
        if (system === "metric") return Math.round(cm);
        return Math.round(cm / 2.54);
    };

    const toKg = (val: number) => {
        if (system === "metric") return val;
        return val / 2.20462;
    };

    const toCm = (val: number) => {
        if (system === "metric") return val;
        return val * 2.54;
    };

    return (
        <UnitContext.Provider value={{
            system,
            toggleSystem,
            weightLabel,
            heightLabel,
            formatWeight,
            formatHeight,
            toKg,
            toCm
        }}>
            {children}
        </UnitContext.Provider>
    );
}

export function useUnitSystem() {
    const context = useContext(UnitContext);
    if (context === undefined) {
        throw new Error("useUnitSystem must be used within a UnitProvider");
    }
    return context;
}
