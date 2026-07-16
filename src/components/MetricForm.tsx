import React, { useState } from "react";
import { UserProfile } from "../types";
import { 
  User, 
  Briefcase, 
  Clock, 
  Activity, 
  Sparkles, 
  Compass,
  Smile,
  Heart
} from "lucide-react";

interface MetricFormProps {
  onSubmit: (profile: UserProfile) => void;
  isLoading: boolean;
}

const OCCUPATION_PRESETS = [
  {
    label: "💻 Software Engineer",
    occupation: "Software Engineer (Sedentary, high mental load, screen eye strain)",
    sleep: "7",
    gender: "Female",
    age: "29",
    height: "168",
    weight: "62",
    preferences: "Low-carb, high-antioxidant",
    focusArea: "Cognitive Focus & Eye Strain Relief"
  },
  {
    label: "🏗️ Construction Worker",
    occupation: "Construction Worker (Highly manual, physical strain, outdoor heat, muscle wear)",
    sleep: "6",
    gender: "Male",
    age: "35",
    height: "182",
    weight: "85",
    preferences: "High protein, hearty",
    focusArea: "Muscle Recovery & Joint Strength"
  },
  {
    label: "🏥 Emergency Room Nurse",
    occupation: "ER Nurse (Shift-based, high stress, prolonged standing, public immune exposure)",
    sleep: "6",
    gender: "Female",
    age: "31",
    height: "165",
    weight: "58",
    preferences: "Gluten-free, easy to snack",
    focusArea: "Immune Defense & Stress Resilience"
  },
  {
    label: "🏫 High School Teacher",
    occupation: "High School Teacher (High vocal strain, continuous standing, mental stress, short breaks)",
    sleep: "7",
    gender: "Non-binary",
    age: "42",
    height: "175",
    weight: "74",
    preferences: "Vegetarian",
    focusArea: "Vocal Care & Sustained Energy"
  }
];

export const MetricForm: React.FC<MetricFormProps> = ({ onSubmit, isLoading }) => {
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    gender: "Female",
    age: "30",
    height: "170",
    weight: "70",
    occupation: "",
    sleep: "7",
    preferences: "",
    focusArea: "Sustained Energy"
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyPreset = (preset: typeof OCCUPATION_PRESETS[0]) => {
    setProfile({
      name: profile.name || "Alex",
      gender: preset.gender,
      age: preset.age,
      height: preset.height,
      weight: preset.weight,
      occupation: preset.occupation,
      sleep: preset.sleep,
      preferences: preset.preferences,
      focusArea: preset.focusArea
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim() || !profile.occupation.trim()) return;
    onSubmit(profile);
  };

  return (
    <div className="bg-white/[0.03] rounded-3xl border border-white/10 p-6 md:p-8 space-y-6">
      <div className="flex items-center gap-3 border-b border-white/10 pb-5">
        <div className="p-3 bg-[#c06c52]/10 text-[#c06c52] rounded-2xl">
          <Activity className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[#c06c52] text-[10px] font-semibold tracking-[0.2em] uppercase mb-0.5">Metabolic Profiler</p>
          <h2 className="text-2xl font-serif italic text-[#f5f2ed]">
            Occupational Wellness Profile
          </h2>
          <p className="text-xs text-white/50 mt-1 uppercase tracking-widest">
            Input metrics to map your occupational metabolism.
          </p>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-white/30 uppercase tracking-[0.15em] block">
          Quick Occupation Profiles
        </span>
        <div className="grid grid-cols-2 gap-2">
          {OCCUPATION_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="text-left text-xs p-3 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] hover:border-[#c06c52]/60 text-white/80 transition-all font-medium flex items-center justify-between cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Row 1: Name & Gender */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-white/30" />
              Your Name
            </label>
            <input
              type="text"
              name="name"
              required
              value={profile.name}
              onChange={handleChange}
              placeholder="e.g., Julian"
              className="w-full text-sm px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-[#f5f2ed] placeholder-white/20 focus:bg-white/[0.07] focus:outline-none focus:border-[#c06c52] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-white/30" />
              Gender
            </label>
            <select
              name="gender"
              value={profile.gender}
              onChange={handleChange}
              className="w-full text-sm px-4 py-2.5 rounded-xl border border-white/10 bg-[#141414] text-[#f5f2ed] focus:outline-none focus:border-[#c06c52] transition-all"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        {/* Row 2: Age, Height, Weight */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1.5">
              Age (yrs)
            </label>
            <input
              type="number"
              name="age"
              min="1"
              max="120"
              required
              value={profile.age}
              onChange={handleChange}
              className="w-full text-sm px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-[#f5f2ed] focus:bg-white/[0.07] focus:outline-none focus:border-[#c06c52] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1.5">
              Height (cm)
            </label>
            <input
              type="number"
              name="height"
              min="50"
              max="250"
              required
              value={profile.height}
              onChange={handleChange}
              className="w-full text-sm px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-[#f5f2ed] focus:bg-white/[0.07] focus:outline-none focus:border-[#c06c52] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1.5">
              Weight (kg)
            </label>
            <input
              type="number"
              name="weight"
              min="20"
              max="300"
              required
              value={profile.weight}
              onChange={handleChange}
              className="w-full text-sm px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-[#f5f2ed] focus:bg-white/[0.07] focus:outline-none focus:border-[#c06c52] transition-all"
            />
          </div>
        </div>

        {/* Occupation & Routine */}
        <div>
          <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-white/30" />
            Occupation & Daily Routine
          </label>
          <input
            type="text"
            name="occupation"
            required
            value={profile.occupation}
            onChange={handleChange}
            placeholder="e.g., Software Architect sitting 8h/day..."
            className="w-full text-sm px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-[#f5f2ed] placeholder-white/20 focus:bg-white/[0.07] focus:outline-none focus:border-[#c06c52] transition-all"
          />
        </div>

        {/* Sleep Hours */}
        <div>
          <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-white/30" />
              Sleep per night:
            </span>
            <span className="font-mono text-xs font-semibold text-[#8a9a5b] bg-[#8a9a5b]/10 px-2 py-0.5 rounded-lg">
              {profile.sleep} hours
            </span>
          </label>
          <input
            type="range"
            name="sleep"
            min="4"
            max="12"
            step="0.5"
            value={profile.sleep}
            onChange={handleChange}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#c06c52] focus:outline-none"
          />
        </div>

        {/* Dietary Restrictions / Allergies */}
        <div>
          <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-white/30" />
            Dietary Preferences / Restrictions
          </label>
          <input
            type="text"
            name="preferences"
            value={profile.preferences}
            onChange={handleChange}
            placeholder="e.g., Low-carb, high-antioxidant, Vegan, None"
            className="w-full text-sm px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-[#f5f2ed] placeholder-white/20 focus:bg-white/[0.07] focus:outline-none focus:border-[#c06c52] transition-all"
          />
        </div>

        {/* Focus Area */}
        <div>
          <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-white/30" />
            Primary Wellness Focus
          </label>
          <select
            name="focusArea"
            value={profile.focusArea}
            onChange={handleChange}
            className="w-full text-sm px-4 py-2.5 rounded-xl border border-white/10 bg-[#141414] text-[#f5f2ed] focus:outline-none focus:border-[#c06c52] transition-all"
          >
            <option value="Sustained Energy & No Afternoon Crash">Sustained Energy & No Afternoon Crash</option>
            <option value="Cognitive Focus & Brain Health">Cognitive Focus & Brain Health</option>
            <option value="Muscle Recovery & Joint Longevity">Muscle Recovery & Joint Longevity</option>
            <option value="Immune Defense & Public Health Prep">Immune Defense & Public Health Prep</option>
            <option value="Stress Reduction & Sleep Quality">Stress Reduction & Sleep Quality</option>
            <option value="Digestive Comfort & Metabolic Support">Digestive Comfort & Metabolic Support</option>
          </select>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 bg-[#c06c52] hover:bg-[#d07d63] text-[#f5f2ed] font-serif uppercase tracking-[0.15em] text-xs py-3.5 px-4 rounded-xl transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-[#c06c52]/50 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-bold"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>FORMULATING MEAL PRESCRIPTION...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>GENERATE WELLNESS MEAL PLAN</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
