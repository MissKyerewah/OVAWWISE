import React, { useState } from "react";
import { MealPlan, UserProfile, Meal } from "../types";
import { 
  Check, 
  RotateCw, 
  Clock, 
  Copy, 
  Printer, 
  ShoppingBag,
  Flame,
  FlameKindling
} from "lucide-react";

interface MealPlanDisplayProps {
  plan: MealPlan;
  profile: UserProfile;
  onMealSwapped: (mealType: "breakfast" | "lunch" | "dinner", newMeal: Meal) => void;
}

export const MealPlanDisplay: React.FC<MealPlanDisplayProps> = ({ plan, profile, onMealSwapped }) => {
  const [swappingMealType, setSwappingMealType] = useState<"breakfast" | "lunch" | "dinner" | null>(null);
  const [swapInstruction, setSwapInstruction] = useState("");
  const [isSwapping, setIsSwapping] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggleIngredient = (id: string) => {
    setCheckedIngredients(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const generateMarkdown = () => {
    return `## 🥗 Your Daily Wellness Meal Plan, ${profile.name}!

### 🔍 Your Workplace Nutrition Profile
* **How Your Job Affects Your Body:** ${plan.workplaceNutritionProfile.howJobAffectsBody}
* **The Sleep & Metabolism Connection:** ${plan.workplaceNutritionProfile.sleepMetabolismConnection}

---

## 🍽️ Your Custom 3-Meal Prescription (To Prevent Illness & Stay Fit)

### 🌅 Breakfast: Ignite & Protect
* **The Meal:** ${plan.meals.breakfast.mealName} (${plan.meals.breakfast.prepTime}, ${plan.meals.breakfast.calories} kcal)
* **Why it fits your job:** ${plan.meals.breakfast.whyItFits}

### ☀️ Lunch: Focus & Sustained Energy
* **The Meal:** ${plan.meals.lunch.mealName} (${plan.meals.lunch.prepTime}, ${plan.meals.lunch.calories} kcal)
* **Why it fits your job:** ${plan.meals.lunch.whyItFits}

### 🌌 Dinner: Recover & Repair
* **The Meal:** ${plan.meals.dinner.mealName} (${plan.meals.dinner.prepTime}, ${plan.meals.dinner.calories} kcal)
* **Why it fits your job:** ${plan.meals.dinner.whyItFits}

---

### 💡 Quick Prep Tip for ${profile.occupation}
${plan.quickPrepTip}

### ✨ A Quick Note of Encouragement
${plan.encouragement}`;
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(generateMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSwapRequest = async (type: "breakfast" | "lunch" | "dinner") => {
    setIsSwapping(true);
    try {
      const response = await fetch("/api/swap-meal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mealType: type,
          currentMeal: plan.meals[type],
          profile,
          swapInstruction: swapInstruction.trim() || undefined
        })
      });
      if (response.ok) {
        const newMeal = await response.json();
        onMealSwapped(type, newMeal);
        setSwappingMealType(null);
        setSwapInstruction("");
      } else {
        alert("Could not swap meal. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Error swapping meal.");
    } finally {
      setIsSwapping(false);
    }
  };

  const totalCalories = 
    plan.meals.breakfast.calories + 
    plan.meals.lunch.calories + 
    plan.meals.dinner.calories;

  // Prescription number simulation
  const prescriptionNo = "882";

  return (
    <div className="space-y-10 print:p-0 print:bg-black print:text-white">
      
      {/* 1. HEADER SECTION (Styled precisely from mock) */}
      <header className="flex flex-col md:flex-row justify-between items-start border-b border-white/10 pb-8 gap-4">
        <div>
          <p className="text-[#c06c52] text-xs font-semibold tracking-[0.3em] uppercase mb-2">
            Culinary Health Coach • Prescription No. {prescriptionNo}
          </p>
          <h1 className="text-4xl md:text-5xl font-serif italic font-light tracking-tight text-[#f5f2ed]">
            {profile.name}
          </h1>
          <p className="text-xs text-white/50 mt-2 uppercase tracking-widest leading-relaxed">
            {profile.occupation.split(" (")[0]} • Age {profile.age} • {profile.height}cm • {profile.weight}kg • {profile.sleep}h Sleep
          </p>
        </div>

        {/* Header Action Controls */}
        <div className="flex flex-wrap items-center gap-2 md:text-right print:hidden">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/[0.02] hover:bg-[#c06c52]/15 text-[#f5f2ed] hover:text-[#f5f2ed] transition-all rounded-xl border border-white/10 hover:border-[#c06c52] cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#8a9a5b]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy Markdown"}</span>
          </button>
          
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/[0.02] hover:bg-white/[0.08] text-white/80 transition-all rounded-xl border border-white/10 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </header>

      {/* 2. WORKPLACE NUTRITION PROFILE & RESTORATIVE SYNC BANNERS */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
        <div className="md:col-span-8 space-y-3">
          <h2 className="text-xs text-white/30 uppercase tracking-[0.2em]">
            🔍 Workplace Nutrition Profile
          </h2>
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-base md:text-lg leading-relaxed font-serif text-white/80">
              <span className="text-[#8a9a5b] font-bold">Energy & Digestive Demands:</span> {plan.workplaceNutritionProfile.howJobAffectsBody}
            </p>
          </div>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h2 className="text-xs text-white/30 uppercase tracking-[0.2em]">
            Restorative Sync
          </h2>
          <div className="bg-[#141414] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
            <p className="text-sm leading-relaxed text-white/60">
              {plan.workplaceNutritionProfile.sleepMetabolismConnection}
            </p>
            <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center text-[11px] font-mono text-white/40">
              <span>Sleep Factor: {profile.sleep}h</span>
              <span>Daily Target: {totalCalories} Kcal</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MEAL PRESCRIPTION GRID */}
      <section className="space-y-4">
        <h2 className="text-xs text-white/30 uppercase tracking-[0.2em]">
          🍽️ Your Custom 3-Meal Prescription (To Prevent Illness & Stay Fit)
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* BREAKFAST COLUMN */}
          <div className="flex flex-col bg-white/[0.02] border border-white/5 rounded-2xl p-6 space-y-4 justify-between hover:border-white/10 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-3">
                <span className="text-xs uppercase tracking-widest text-[#c06c52] font-semibold flex items-center gap-1">
                  🌅 Breakfast
                </span>
                
                <button
                  onClick={() => setSwappingMealType(swappingMealType === "breakfast" ? null : "breakfast")}
                  className="text-[10px] uppercase tracking-wider text-white/40 hover:text-[#c06c52] flex items-center gap-1 transition-all cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  Swap
                </button>
              </div>

              {swappingMealType === "breakfast" && (
                <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3 space-y-2 animate-fade-in text-xs">
                  <input
                    type="text"
                    placeholder="Custom instructions (e.g., faster, vegan...)"
                    value={swapInstruction}
                    onChange={(e) => setSwapInstruction(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 rounded-lg border border-white/10 bg-black text-[#f5f2ed] focus:outline-none focus:border-[#c06c52]"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => setSwappingMealType(null)}
                      className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-white/60 text-[10px]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSwapRequest("breakfast")}
                      disabled={isSwapping}
                      className="px-3 py-1 bg-[#c06c52] hover:bg-[#d07d63] text-white rounded text-[10px] font-bold"
                    >
                      {isSwapping ? "..." : "Confirm"}
                    </button>
                  </div>
                </div>
              )}

              <h3 className="text-xl md:text-2xl font-serif text-[#f5f2ed] leading-snug">
                {plan.meals.breakfast.mealName}
              </h3>

              <p className="text-sm text-white/60 leading-relaxed font-sans">
                {plan.meals.breakfast.whyItFits}
              </p>

              {/* Functional Ingredients list */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3 text-[#c06c52]" /> Ingredients Checklist
                </span>
                <div className="space-y-1">
                  {plan.meals.breakfast.ingredients.map((ing, idx) => {
                    const id = `b-${idx}`;
                    const checked = checkedIngredients[id];
                    return (
                      <div 
                        key={idx}
                        onClick={() => toggleIngredient(id)}
                        className={`text-xs flex items-center gap-2 p-1.5 rounded cursor-pointer transition-all ${checked ? "text-white/20 line-through" : "text-white/70 hover:text-white"}`}
                      >
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${checked ? "bg-[#8a9a5b] border-[#8a9a5b]" : "border-white/20 bg-transparent"}`}>
                          {checked && <Check className="w-2.5 h-2.5 text-black" />}
                        </div>
                        <span className="truncate">{ing}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 text-[11px] uppercase tracking-wider text-[#8a9a5b] flex justify-between font-mono">
              <span>{plan.meals.breakfast.prepTime} Prep</span>
              <span>{plan.meals.breakfast.calories} Kcal</span>
              <span>{plan.meals.breakfast.protein} Protein</span>
            </div>
          </div>

          {/* LUNCH COLUMN */}
          <div className="flex flex-col bg-white/[0.02] border border-white/5 rounded-2xl p-6 space-y-4 justify-between hover:border-white/10 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-3">
                <span className="text-xs uppercase tracking-widest text-[#c06c52] font-semibold flex items-center gap-1">
                  ☀️ Lunch
                </span>
                
                <button
                  onClick={() => setSwappingMealType(swappingMealType === "lunch" ? null : "lunch")}
                  className="text-[10px] uppercase tracking-wider text-white/40 hover:text-[#c06c52] flex items-center gap-1 transition-all cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  Swap
                </button>
              </div>

              {swappingMealType === "lunch" && (
                <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3 space-y-2 animate-fade-in text-xs">
                  <input
                    type="text"
                    placeholder="Custom instructions (e.g., cold lunch...)"
                    value={swapInstruction}
                    onChange={(e) => setSwapInstruction(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 rounded-lg border border-white/10 bg-black text-[#f5f2ed] focus:outline-none focus:border-[#c06c52]"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => setSwappingMealType(null)}
                      className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-white/60 text-[10px]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSwapRequest("lunch")}
                      disabled={isSwapping}
                      className="px-3 py-1 bg-[#c06c52] hover:bg-[#d07d63] text-white rounded text-[10px] font-bold"
                    >
                      {isSwapping ? "..." : "Confirm"}
                    </button>
                  </div>
                </div>
              )}

              <h3 className="text-xl md:text-2xl font-serif text-[#f5f2ed] leading-snug">
                {plan.meals.lunch.mealName}
              </h3>

              <p className="text-sm text-white/60 leading-relaxed font-sans">
                {plan.meals.lunch.whyItFits}
              </p>

              {/* Functional Ingredients list */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3 text-[#c06c52]" /> Ingredients Checklist
                </span>
                <div className="space-y-1">
                  {plan.meals.lunch.ingredients.map((ing, idx) => {
                    const id = `l-${idx}`;
                    const checked = checkedIngredients[id];
                    return (
                      <div 
                        key={idx}
                        onClick={() => toggleIngredient(id)}
                        className={`text-xs flex items-center gap-2 p-1.5 rounded cursor-pointer transition-all ${checked ? "text-white/20 line-through" : "text-white/70 hover:text-white"}`}
                      >
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${checked ? "bg-[#8a9a5b] border-[#8a9a5b]" : "border-white/20 bg-transparent"}`}>
                          {checked && <Check className="w-2.5 h-2.5 text-black" />}
                        </div>
                        <span className="truncate">{ing}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 text-[11px] uppercase tracking-wider text-[#8a9a5b] flex justify-between font-mono">
              <span>{plan.meals.lunch.prepTime} Prep</span>
              <span>{plan.meals.lunch.calories} Kcal</span>
              <span>{plan.meals.lunch.protein} Protein</span>
            </div>
          </div>

          {/* DINNER COLUMN */}
          <div className="flex flex-col bg-white/[0.02] border border-white/5 rounded-2xl p-6 space-y-4 justify-between hover:border-white/10 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-3">
                <span className="text-xs uppercase tracking-widest text-[#c06c52] font-semibold flex items-center gap-1">
                  🌌 Dinner
                </span>
                
                <button
                  onClick={() => setSwappingMealType(swappingMealType === "dinner" ? null : "dinner")}
                  className="text-[10px] uppercase tracking-wider text-white/40 hover:text-[#c06c52] flex items-center gap-1 transition-all cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  Swap
                </button>
              </div>

              {swappingMealType === "dinner" && (
                <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3 space-y-2 animate-fade-in text-xs">
                  <input
                    type="text"
                    placeholder="Custom instructions (e.g., high magnesium...)"
                    value={swapInstruction}
                    onChange={(e) => setSwapInstruction(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 rounded-lg border border-white/10 bg-black text-[#f5f2ed] focus:outline-none focus:border-[#c06c52]"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => setSwappingMealType(null)}
                      className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-white/60 text-[10px]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSwapRequest("dinner")}
                      disabled={isSwapping}
                      className="px-3 py-1 bg-[#c06c52] hover:bg-[#d07d63] text-white rounded text-[10px] font-bold"
                    >
                      {isSwapping ? "..." : "Confirm"}
                    </button>
                  </div>
                </div>
              )}

              <h3 className="text-xl md:text-2xl font-serif text-[#f5f2ed] leading-snug">
                {plan.meals.dinner.mealName}
              </h3>

              <p className="text-sm text-white/60 leading-relaxed font-sans">
                {plan.meals.dinner.whyItFits}
              </p>

              {/* Functional Ingredients list */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3 text-[#c06c52]" /> Ingredients Checklist
                </span>
                <div className="space-y-1">
                  {plan.meals.dinner.ingredients.map((ing, idx) => {
                    const id = `d-${idx}`;
                    const checked = checkedIngredients[id];
                    return (
                      <div 
                        key={idx}
                        onClick={() => toggleIngredient(id)}
                        className={`text-xs flex items-center gap-2 p-1.5 rounded cursor-pointer transition-all ${checked ? "text-white/20 line-through" : "text-white/70 hover:text-white"}`}
                      >
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${checked ? "bg-[#8a9a5b] border-[#8a9a5b]" : "border-white/20 bg-transparent"}`}>
                          {checked && <Check className="w-2.5 h-2.5 text-black" />}
                        </div>
                        <span className="truncate">{ing}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 text-[11px] uppercase tracking-wider text-[#8a9a5b] flex justify-between font-mono">
              <span>{plan.meals.dinner.prepTime} Prep</span>
              <span>{plan.meals.dinner.calories} Kcal</span>
              <span>{plan.meals.dinner.protein} Protein</span>
            </div>
          </div>

        </div>
      </section>

      {/* 4. FOOTER / PRACTICAL TIPS */}
      <footer className="mt-10 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-start md:items-center gap-4 max-w-xl">
          <div className="w-10 h-10 rounded-full border border-[#8a9a5b] flex items-center justify-center text-[#8a9a5b] text-lg font-serif shrink-0">
            !
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">Chef's Practical Prep Tip</p>
            <p className="text-sm text-white/80 italic font-serif leading-relaxed">
              {plan.quickPrepTip}
            </p>
          </div>
        </div>

        <div className="md:text-right">
          <p className="text-sm font-serif italic text-white/90 leading-relaxed">
            "{plan.encouragement}"
          </p>
        </div>
      </footer>

    </div>
  );
};
