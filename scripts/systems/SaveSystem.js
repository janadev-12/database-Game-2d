const STORAGE_KEY = "G0464_DATABASE_RESCUE_SAVE_V1";

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  highScores: { 1: 0, 2: 0 },
  stars: { 1: 0, 2: 0 },
  credits: 0,
  achievements: [],
  activeSession: null,
  settings: {
    musicVolume: 0.45,
    sfxVolume: 0.75,
    difficulty: "hard",
    screenShake: true
  }
};

export class SaveSystem {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
        highScores: { ...DEFAULT_SAVE.highScores, ...(parsed.highScores || {}) },
        stars: { ...DEFAULT_SAVE.stars, ...(parsed.stars || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (err) {
      console.warn("Save failed:", err);
    }
  }

  unlockAchievement(id) {
    if (!this.data.achievements.includes(id)) {
      this.data.achievements.push(id);
      this.save();
      return true;
    }
    return false;
  }

  recordLevelClear(levelId, score, hp) {
    if (score > (this.data.highScores[levelId] || 0)) {
      this.data.highScores[levelId] = score;
    }
    const stars = hp >= 95 ? 3 : hp >= 55 ? 2 : 1;
    if (stars > (this.data.stars[levelId] || 0)) {
      this.data.stars[levelId] = stars;
    }
    if (levelId + 1 > this.data.unlockedLevel && levelId < 2) {
      this.data.unlockedLevel = levelId + 1;
    }
    this.data.credits += Math.max(10, Math.floor(score / 30));
    this.data.activeSession = null;
    this.save();
    return stars;
  }

  saveSession(session) {
    this.data.activeSession = session;
    this.save();
  }

  clearSession() {
    this.data.activeSession = null;
    this.save();
  }

  resetAll() {
    this.data = structuredClone(DEFAULT_SAVE);
    this.save();
  }
}
