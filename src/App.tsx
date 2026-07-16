import React, { useState, useEffect } from "react";
import { UserProfile, MealPlan, SavedPlan, Meal } from "./types";
import { MetricForm } from "./components/MetricForm";
import { MealPlanDisplay } from "./components/MealPlanDisplay";
import { 
  ChefHat, 
  Trash2, 
  ShieldAlert,
  CalendarDays,
  Utensils,
  ChevronRight,
  Compass,
  Heart
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [currentPlan, setCurrentPlan] = useState<MealPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [history, setHistory] = useState<SavedPlan[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);

  // Load saved history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("occupational_meals_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Error reading from localStorage:", e);
    }
  }, []);

  // Save history to localStorage whenever it changes
  const saveToHistory = (newPlan: MealPlan, userProfile: UserProfile) => {
    try {
      const savedItem: SavedPlan = {
        id: Math.random().toString(36).substr(2, 9),
        profile: userProfile,
        plan: newPlan,
        createdAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        })
      };
      const updatedHistory = [savedItem, ...history];
      setHistory(updatedHistory);
      localStorage.setItem("occupational_meals_history", JSON.stringify(updatedHistory));
    } catch (e) {
      console.error("Error saving history:", e);
    }
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = history.filter(item => item.id !== id);
      setHistory(updated);
      localStorage.setItem("occupational_meals_history", JSON.stringify(updated));
      
      // If we deleted the active plan, clear it
      if (currentPlan && history.find(h => h.id === id)?.plan === currentPlan) {
        setCurrentPlan(null);
        setProfile(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectHistory = (item: SavedPlan) => {
    setProfile(item.profile);
    setCurrentPlan(item.plan);
    setApiError(null);
    
    // Scroll smoothly to meal plan
    setTimeout(() => {
      document.getElementById("meal-plan-section")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // Animated loading sequence strings
  const loadingSteps = [
    "Analyzing workplace metabolic toll...",
    "Calculating occupational energy expenditure...",
    "Identifying preventative ingredients for job-related ailments...",
    "Formulating work-friendly prep tips & packable recipes...",
    "Finalizing culinary health prescription..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep(prev => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleGeneratePlan = async (userProfile: UserProfile) => {
    setIsLoading(true);
    setApiError(null);
    setProfile(userProfile);
    setCurrentPlan(null);

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userProfile),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate meal plan.");
      }

      const planData: MealPlan = await response.json();
      setCurrentPlan(planData);
      saveToHistory(planData, userProfile);

      // Scroll smoothly to meal plan once generated
      setTimeout(() => {
        document.getElementById("meal-plan-section")?.scrollIntoView({ behavior: "smooth" });
      }, 200);

    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Something went wrong while contacting the server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMealSwapped = (mealType: "breakfast" | "lunch" | "dinner", newMeal: Meal) => {
    if (!currentPlan) return;
    
    const updatedPlan: MealPlan = {
      ...currentPlan,
      meals: {
        ...currentPlan.meals,
        [mealType]: newMeal
      }
    };
    setCurrentPlan(updatedPlan);

    // Update the item in history as well if active
    const activeHistoryItem = history.find(h => JSON.stringify(h.plan) === JSON.stringify(currentPlan));
    if (activeHistoryItem) {
      const updatedHistory = history.map(item => {
        if (item.id === activeHistoryItem.id) {
          return { ...item, plan: updatedPlan };
        }
        return item;
      });
      setHistory(updatedHistory);
      localStorage.setItem("occupational_meals_history", JSON.stringify(updatedHistory));
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f5f2ed] flex flex-col selection:bg-[#c06c52]/30 font-sans">
      
      {/* GLOBAL NAVBAR */}
      <header className="sticky top-0 z-30 bg-[#0a0a0a]/85 backdrop-blur-md border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-[#c06c52]/10 text-[#c06c52] rounded-2xl border border-white/5">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-serif italic text-[#f5f2ed] tracking-tight leading-tight">
                Occupational Nutritionist
              </h1>
              <span className="text-[10px] text-white/40 font-mono tracking-[0.2em] uppercase block">
                Culinary Health Coach
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-white/40 uppercase tracking-widest bg-white/[0.04] px-3 py-1.5 rounded-xl border border-white/5">
              <span className="w-1.5 h-1.5 bg-[#8a9a5b] rounded-full animate-pulse" />
              Gemini Active
            </div>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Metric Form & History (Spans 5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          
          <MetricForm onSubmit={handleGeneratePlan} isLoading={isLoading} />

          {/* HISTORY SECTION */}
          {history.length > 0 && (
            <div className="bg-white/[0.03] rounded-3xl border border-white/10 p-6 space-y-4">
              <h3 className="text-xs font-semibold text-white/40 uppercase tracking-[0.15em] flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-[#c06c52]" />
                Previous Prescriptions ({history.length})
              </h3>
              
              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelectHistory(item)}
                    className="group text-left p-3.5 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] hover:border-[#c06c52]/40 transition-all cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 overflow-hidden">
                      <span className="font-bold text-sm text-[#f5f2ed] group-hover:text-[#c06c52] transition-colors block truncate">
                        {item.profile.name} — {item.profile.occupation.split(" (")[0]}
                      </span>
                      <div className="flex items-center gap-2 text-[10px] text-white/40 font-mono">
                        <span>{item.createdAt}</span>
                        <span>•</span>
                        <span>{item.profile.sleep}h Sleep</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => deleteHistoryItem(item.id, e)}
                        className="p-1.5 text-white/30 hover:text-rose-500 hover:bg-rose-950/20 rounded-lg transition-all print:hidden cursor-pointer"
                        title="Delete Plan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-[#c06c52] transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Results or Empty / Loading State (Spans 7 columns) */}
        <div className="lg:col-span-7 space-y-6" id="meal-plan-section">
          
          <AnimatePresence mode="wait">
            
            {/* 1. LOADING STATE */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 md:p-12 text-center space-y-6"
              >
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 rounded-full border-4 border-[#c06c52]/10 animate-pulse" />
                  <div className="absolute inset-0 rounded-full border-4 border-t-[#c06c52] animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center text-[#c06c52]">
                    <Utensils className="w-8 h-8 animate-bounce" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-serif italic text-[#f5f2ed]">
                    Formulating Your Daily Plan
                  </h3>
                  <p className="text-[#8a9a5b] font-mono text-xs uppercase tracking-widest transition-all animate-pulse h-6">
                    {loadingSteps[loadingStep]}
                  </p>
                </div>

                <div className="max-w-xs mx-auto bg-[#141414] border border-white/5 rounded-2xl p-4 text-xs text-white/40 leading-relaxed">
                  Analyzing shift cycles, standing/sitting demands, and functional micro-nutrients to build your 3-meal outline.
                </div>
              </motion.div>
            )}

            {/* 2. ERROR STATE */}
            {apiError && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 text-center space-y-4"
              >
                <div className="w-12 h-12 bg-rose-950/20 text-rose-400 rounded-2xl flex items-center justify-center mx-auto border border-rose-500/20">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-serif italic text-[#f5f2ed]">
                    Nutrition Engine Error
                  </h3>
                  <p className="text-sm text-white/60">
                    {apiError}
                  </p>
                </div>
                <button
                  onClick={() => handleGeneratePlan(profile!)}
                  className="px-4 py-2.5 text-xs font-serif uppercase tracking-widest bg-[#c06c52] hover:bg-[#d07d63] text-white transition-all rounded-xl"
                >
                  Retry Plan Formulation
                </button>
              </motion.div>
            )}

            {/* 3. MEAL PLAN DISPLAYED */}
            {currentPlan && profile && !isLoading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                <MealPlanDisplay 
                  plan={currentPlan} 
                  profile={profile} 
                  onMealSwapped={handleMealSwapped} 
                />
              </motion.div>
            )}

            {/* 4. DEFAULT INTRO / EMPTY STATE */}
            {!currentPlan && !isLoading && !apiError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 md:p-12 space-y-8"
              >
                <div className="text-center space-y-3">
                  <div className="inline-flex p-3 bg-[#c06c52]/10 text-[#c06c52] rounded-3xl mb-1 border border-white/5">
                    <ChefHat className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-serif italic font-light tracking-tight text-[#f5f2ed]">
                    Prescriptive Culinary Care
                  </h2>
                  <p className="text-white/60 text-sm max-w-md mx-auto leading-relaxed">
                    Welcome! I am your Occupational Nutritionist and Culinary Health Coach. Let's build a daily meal structure designed specifically to counter the stresses of your job.
                  </p>
                </div>

                {/* Educational Bento Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 border border-white/5 bg-[#141414] rounded-2xl space-y-2">
                    <span className="text-sm font-semibold text-[#f5f2ed] flex items-center gap-1.5 font-serif italic">
                      <Compass className="w-4 h-4 text-[#c06c52]" />
                      Job-Specific Fueling
                    </span>
                    <p className="text-xs text-white/50 leading-relaxed">
                      We calibrate complex carbohydrate buffers for sedentary desk roles, or rich lean proteins & magnesium restorers for taxing physical routines.
                    </p>
                  </div>

                  <div className="p-5 border border-white/5 bg-[#141414] rounded-2xl space-y-2">
                    <span className="text-sm font-semibold text-[#f5f2ed] flex items-center gap-1.5 font-serif italic">
                      <Heart className="w-4 h-4 text-[#8a9a5b]" />
                      Preventative Ingredients
                    </span>
                    <p className="text-xs text-white/50 leading-relaxed">
                      Targeting specific physical and mental hazards: from computer eye fatigue and joint strain, to standing varicose risk or immune defense.
                    </p>
                  </div>
                </div>

                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 text-xs text-white/60 leading-relaxed flex items-center gap-3">
                  <span className="text-lg">💡</span>
                  <span>Enter your name and occupation on the left, or select one of our common presets to generate an initial 3-meal prescription instantly.</span>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="bg-[#0a0a0a] border-t border-white/10 py-6 mt-12 text-center text-[11px] text-white/40 tracking-wider uppercase print:hidden">
        <p className="max-w-7xl mx-auto px-6">
          Occupational Culinary Coach & Nutrition Prescription Applet • Empowering occupational wellness with fresh culinary science.
        </p>
      </footer>

    </div>
  );
}
