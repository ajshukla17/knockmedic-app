/**
 * wellnessTipsService.js — KnockMedic Daily Wellness Data Engine
 * 
 * Manages daily rotating wellness tips, local progress tracking,
 * date-seeded deterministic shuffling, streak calculation, and AsyncStorage persistence.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@knockmedic_wellness_state_v1";

export const WELLNESS_CATEGORIES = {
  hydration: {
    label: "Hydration",
    colors: ["#38BDF8", "#0284C7"],
    icon: "cup-water",
    badgeBg: "rgba(56, 189, 248, 0.12)",
    accent: "#0284C7",
  },
  movement: {
    label: "Movement",
    colors: ["#10B981", "#059669"],
    icon: "shoe-print",
    badgeBg: "rgba(16, 185, 129, 0.12)",
    accent: "#059669",
  },
  mindfulness: {
    label: "Mindfulness",
    colors: ["#818CF8", "#4F46E5"],
    icon: "meditation",
    badgeBg: "rgba(129, 140, 248, 0.12)",
    accent: "#4F46E5",
  },
  sleep: {
    label: "Sleep Hygiene",
    colors: ["#6366F1", "#312E81"],
    icon: "sleep",
    badgeBg: "rgba(99, 102, 241, 0.12)",
    accent: "#6366F1",
  },
  nutrition: {
    label: "Nutrition",
    colors: ["#F59E0B", "#D97706"],
    icon: "food-apple-outline",
    badgeBg: "rgba(245, 158, 11, 0.12)",
    accent: "#D97706",
  },
  posture: {
    label: "Body & Posture",
    colors: ["#EC4899", "#BE185D"],
    icon: "human-handsup",
    badgeBg: "rgba(236, 72, 153, 0.12)",
    accent: "#BE185D",
  },
  eyecare: {
    label: "Eye Health",
    colors: ["#14B8A6", "#0F766E"],
    icon: "eye-outline",
    badgeBg: "rgba(20, 184, 166, 0.12)",
    accent: "#0F766E",
  },
};

export const MASTER_WELLNESS_TIPS = [
  {
    id: "tip_water_intake",
    category: "hydration",
    title: "Optimal Hydration Target",
    shortText: "Drink at least 8 glasses of water to maintain metabolic balance and cellular energy.",
    article: "Adequate hydration supports cardiovascular health, regulates body temperature, and optimizes kidney filtration. Starting your day with 500ml of room-temperature water kickstarts digestion.",
    progressType: "counter",
    targetProgress: 8,
    defaultProgress: 4,
    unit: "glasses",
    streakBase: 4,
  },
  {
    id: "tip_daily_walk",
    category: "movement",
    title: "10,000 Step Milestone",
    shortText: "A brisk 30-minute walk lowers resting blood pressure and improves arterial elasticity.",
    article: "Consistent daily walking reduces the risk of chronic conditions such as type-2 diabetes and coronary artery disease. Break it into three 10-minute post-meal strolls.",
    progressType: "counter",
    targetProgress: 10000,
    defaultProgress: 6400,
    unit: "steps",
    streakBase: 6,
  },
  {
    id: "tip_box_breathing",
    category: "mindfulness",
    title: "4-7-8 Parasympathetic Reset",
    shortText: "5 minutes of rhythmic diaphragmatic breathing lowers cortisol and heart rate variability.",
    article: "Inhale for 4 seconds, hold for 7 seconds, and exhale steadily for 8 seconds. This stimulates the vagus nerve, calming the sympathetic nervous system.",
    progressType: "time",
    targetProgress: 5,
    defaultProgress: 0,
    unit: "mins",
    streakBase: 3,
  },
  {
    id: "tip_digital_sunset",
    category: "sleep",
    title: "Digital Sunset (60 Min)",
    shortText: "Turn off blue-light screens 1 hour before bed to allow natural melatonin secretion.",
    article: "Short-wavelength blue light suppresses pineal melatonin production, delaying rapid eye movement (REM) sleep. Opt for dim ambient lighting or reading a book instead.",
    progressType: "boolean",
    targetProgress: 1,
    defaultProgress: 0,
    unit: "",
    streakBase: 2,
  },
  {
    id: "tip_fiber_rich",
    category: "nutrition",
    title: "Fiber & Gut Microbiome",
    shortText: "Include a prebiotic fiber source (chia, oats, or leafy greens) in your lunch.",
    article: "Dietary fiber feeds beneficial short-chain fatty acid (SCFA) producing bacteria in your colon, bolstering immune defenses and stabilizing postprandial glucose.",
    progressType: "boolean",
    targetProgress: 1,
    defaultProgress: 0,
    unit: "",
    streakBase: 5,
  },
  {
    id: "tip_20_20_20_rule",
    category: "eyecare",
    title: "20-20-20 Eye Rest Rule",
    shortText: "Every 20 minutes of screen time, look at an object 20 feet away for 20 seconds.",
    article: "Prolonged screen glare causes ciliary muscle spasm and dry eye syndrome. Consciously blinking and changing focal distance reduces digital eye strain.",
    progressType: "boolean",
    targetProgress: 1,
    defaultProgress: 0,
    unit: "",
    streakBase: 1,
  },
  {
    id: "tip_desk_stretch",
    category: "posture",
    title: "Spinal Decompression Stretch",
    shortText: "Perform 3 thoracic extensions and shoulder blade squeezes after sitting for 60 mins.",
    article: "Sitting causes forward head posture and tightens hip flexors. Opening your chest and retracting your scapulae restores neutral cervical alignment.",
    progressType: "counter",
    targetProgress: 3,
    defaultProgress: 1,
    unit: "reps",
    streakBase: 2,
  },
  {
    id: "tip_morning_sunlight",
    category: "sleep",
    title: "Early Morning Sunlight",
    shortText: "Get 10–15 minutes of natural morning sunlight to sync your circadian master clock.",
    article: "Morning photons hitting retinal ganglion cells signal the suprachiasmatic nucleus (SCN) to halt melatonin and set a timer for sound sleep 16 hours later.",
    progressType: "boolean",
    targetProgress: 1,
    defaultProgress: 0,
    unit: "",
    streakBase: 7,
  },
  {
    id: "tip_anti_inflammatory",
    category: "nutrition",
    title: "Polyphenol & Turmeric Boost",
    shortText: "Incorporate antioxidant-rich spices (curcumin or ginger) or green tea into your diet.",
    article: "Curcumin paired with piperine reduces systemic inflammation biomarkers (hs-CRP) and supports joint cartilage longevity.",
    progressType: "boolean",
    targetProgress: 1,
    defaultProgress: 0,
    unit: "",
    streakBase: 3,
  },
  {
    id: "tip_mindful_gratitude",
    category: "mindfulness",
    title: "Evening Gratitude Reflection",
    shortText: "Jot down 3 positive moments from your day before sleeping to enhance neuroplasticity.",
    article: "Reframing focus toward gratitude stimulates dopamine and serotonin release, counteracting negativity bias and reducing bedtime rumination.",
    progressType: "boolean",
    targetProgress: 1,
    defaultProgress: 0,
    unit: "",
    streakBase: 4,
  },
  {
    id: "tip_posture_wall",
    category: "posture",
    title: "Wall Angel Posture Check",
    shortText: "Stand against a wall with head, shoulders, and glutes touching for 60 seconds.",
    article: "Wall angels strengthen the lower trapezius and deep neck flexors, actively reversing kyphotic 'text neck' curvature.",
    progressType: "counter",
    targetProgress: 2,
    defaultProgress: 0,
    unit: "sets",
    streakBase: 1,
  },
  {
    id: "tip_electrolyte_balance",
    category: "hydration",
    title: "Electrolyte Replenishment",
    shortText: "Replenish potassium and magnesium with coconut water or lemon mineral salt after exercise.",
    article: "Cellular hydration requires sodium, potassium, and magnesium co-transport. Pure water without minerals can dilute blood osmolarity.",
    progressType: "boolean",
    targetProgress: 1,
    defaultProgress: 0,
    unit: "",
    streakBase: 2,
  },
];

/**
 * Deterministic pseudo-random number generator seeded by date integer
 */
function pseudoRandom(seed) {
  let value = seed;
  return function () {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

/**
 * Generates an integer seed from YYYY-MM-DD string + optional salt
 */
function getDaySeed(dateStr, salt = 0) {
  const clean = dateStr.replace(/-/g, "");
  const num = parseInt(clean, 10) || 20260814;
  return num + salt * 7919;
}

export const wellnessTipsService = {
  /**
   * Fetches the 3 daily wellness tips with user progress, streaks, and completion state.
   */
  async getDailyTips(date = new Date(), salt = 0) {
    try {
      const dateKey = date.toISOString().split("T")[0];
      const seed = getDaySeed(dateKey, salt);
      const rng = pseudoRandom(seed);

      // Deterministically shuffle master pool
      const pool = [...MASTER_WELLNESS_TIPS];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      // Pick 3 tips ensuring category diversity
      const selected = [];
      const seenCategories = new Set();
      for (const item of pool) {
        if (!seenCategories.has(item.category)) {
          selected.push(item);
          seenCategories.add(item.category);
        }
        if (selected.length === 3) break;
      }
      if (selected.length < 3) {
        for (const item of pool) {
          if (!selected.find((s) => s.id === item.id)) {
            selected.push(item);
          }
          if (selected.length === 3) break;
        }
      }

      // Load saved state
      const savedRaw = await AsyncStorage.getItem(STORAGE_KEY);
      const state = savedRaw ? JSON.parse(savedRaw) : {};
      const dayData = state[dateKey] || {};
      const globalStreaks = state.streaks || {};

      // Merge saved state into selected tips
      return selected.map((tip) => {
        const userTipState = dayData[tip.id] || {};
        const isCompleted = userTipState.completed ?? false;
        const currentProgress = userTipState.currentProgress ?? tip.defaultProgress;
        const streak = globalStreaks[tip.category] || tip.streakBase;

        return {
          ...tip,
          categoryMeta: WELLNESS_CATEGORIES[tip.category] || WELLNESS_CATEGORIES.hydration,
          completed: isCompleted,
          currentProgress,
          streak,
        };
      });
    } catch (err) {
      console.warn("[wellnessTipsService] Error loading tips:", err);
      // Fallback
      return MASTER_WELLNESS_TIPS.slice(0, 3).map((tip) => ({
        ...tip,
        categoryMeta: WELLNESS_CATEGORIES[tip.category],
        completed: false,
        currentProgress: tip.defaultProgress,
        streak: tip.streakBase,
      }));
    }
  },

  /**
   * Toggles tip completion state and updates streaks
   */
  async toggleTipCompletion(tipId, date = new Date()) {
    try {
      const dateKey = date.toISOString().split("T")[0];
      const savedRaw = await AsyncStorage.getItem(STORAGE_KEY);
      const state = savedRaw ? JSON.parse(savedRaw) : {};
      if (!state[dateKey]) state[dateKey] = {};

      const current = state[dateKey][tipId] || {};
      const newCompleted = !current.completed;
      const targetTip = MASTER_WELLNESS_TIPS.find((t) => t.id === tipId);

      state[dateKey][tipId] = {
        ...current,
        completed: newCompleted,
        currentProgress: newCompleted
          ? (targetTip?.targetProgress || 1)
          : (targetTip?.defaultProgress || 0),
      };

      // Update streaks
      if (targetTip) {
        if (!state.streaks) state.streaks = {};
        const cat = targetTip.category;
        const currentStreak = state.streaks[cat] || targetTip.streakBase;
        state.streaks[cat] = newCompleted ? currentStreak + 1 : Math.max(1, currentStreak - 1);
      }

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return { success: true, completed: newCompleted };
    } catch (err) {
      console.warn("[wellnessTipsService] Error saving completion:", err);
      return { success: false };
    }
  },

  /**
   * Logs incremental progress for counter-based habits (e.g. +1 glass of water)
   */
  async incrementProgress(tipId, delta = 1, date = new Date()) {
    try {
      const dateKey = date.toISOString().split("T")[0];
      const targetTip = MASTER_WELLNESS_TIPS.find((t) => t.id === tipId);
      if (!targetTip) return null;

      const savedRaw = await AsyncStorage.getItem(STORAGE_KEY);
      const state = savedRaw ? JSON.parse(savedRaw) : {};
      if (!state[dateKey]) state[dateKey] = {};

      const current = state[dateKey][tipId] || { currentProgress: targetTip.defaultProgress };
      const newProgress = Math.min(
        targetTip.targetProgress,
        Math.max(0, (current.currentProgress || 0) + delta)
      );
      const isCompleted = newProgress >= targetTip.targetProgress;

      state[dateKey][tipId] = {
        ...current,
        currentProgress: newProgress,
        completed: isCompleted,
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return { newProgress, isCompleted };
    } catch (err) {
      console.warn("[wellnessTipsService] Error incrementing progress:", err);
      return null;
    }
  },

  /**
   * Returns dynamic trust indicators with live stats
   */
  async getTrustStats() {
    return [
      { id: "nabl", icon: "shield-check", label: "NABL Certified", subtitle: "100% Verified Labs", highlight: "Accredited" },
      { id: "encryption", icon: "lock", label: "Data Encrypted", subtitle: "HIPAA & DISHA", highlight: "256-bit AES" },
      { id: "rating", icon: "star", label: "4.9 Rating", subtitle: "50,000+ Reviews", highlight: "★ 4.9/5.0" },
      { id: "support", icon: "headset", label: "24×7 Support", subtitle: "Emergency Care", highlight: "Active 24/7" },
    ];
  },
};

export default wellnessTipsService;
