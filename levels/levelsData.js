export const LEVELS = [
  {
    id: 1,
    code: "SECTOR-01",
    name: "Low-Hazard Archive Vault",
    subtitle: "Learn core extraction: collect intact green records, purge red corrupted blocks, and reach the extraction node.",
    timeLimit: 75,
    recordsToRestore: 6,
    movingPlatforms: false,
    shiftInterval: 0,
    sentryCount: 2,
    bossLevel: false,
    tutorial: true,
    theme: {
      skyTop: "#051124",
      skyBottom: "#0a2540",
      gridColor: "rgba(34, 211, 238, 0.08)",
      accent: "#22d3ee"
    },
    platforms: [
      { x: 0.05, y: 0.83, w: 0.90, h: 24, baseX: 0.05, baseY: 0.83, moveX: 0, moveY: 0, speed: 0 },
      { x: 0.14, y: 0.65, w: 0.24, h: 16, baseX: 0.14, baseY: 0.65, moveX: 0, moveY: 0, speed: 0 },
      { x: 0.62, y: 0.65, w: 0.24, h: 16, baseX: 0.62, baseY: 0.65, moveX: 0, moveY: 0, speed: 0 },
      { x: 0.36, y: 0.47, w: 0.28, h: 16, baseX: 0.36, baseY: 0.47, moveX: 0, moveY: 0, speed: 0 },
      { x: 0.12, y: 0.31, w: 0.20, h: 16, baseX: 0.12, baseY: 0.31, moveX: 0, moveY: 0, speed: 0 },
      { x: 0.68, y: 0.31, w: 0.20, h: 16, baseX: 0.68, baseY: 0.31, moveX: 0, moveY: 0, speed: 0 }
    ],
    spawn: { x: 0.10, y: 0.74 },
    exitNode: { x: 0.80, y: 0.22 }
  },
  {
    id: 2,
    code: "SECTOR-02",
    name: "Shifting Core & Firewall Sentinel",
    subtitle: "Shifting stage geometry, active countdown pressure, patrol sentries, and the G0464 Core Firewall boss.",
    timeLimit: 65,
    recordsToRestore: 8,
    movingPlatforms: true,
    shiftInterval: 8.5,
    sentryCount: 3,
    bossLevel: true,
    tutorial: false,
    theme: {
      skyTop: "#130924",
      skyBottom: "#28103f",
      gridColor: "rgba(192, 132, 252, 0.09)",
      accent: "#c084fc"
    },
    platforms: [
      { x: 0.05, y: 0.84, w: 0.90, h: 24, baseX: 0.05, baseY: 0.84, moveX: 0, moveY: 0, speed: 0 },
      { x: 0.12, y: 0.67, w: 0.22, h: 16, baseX: 0.12, baseY: 0.67, moveX: 0.06, moveY: 0, speed: 1.5 },
      { x: 0.40, y: 0.56, w: 0.20, h: 16, baseX: 0.40, baseY: 0.56, moveX: 0, moveY: 0.05, speed: 1.8 },
      { x: 0.66, y: 0.67, w: 0.22, h: 16, baseX: 0.66, baseY: 0.67, moveX: -0.06, moveY: 0, speed: 1.5 },
      { x: 0.22, y: 0.36, w: 0.20, h: 16, baseX: 0.22, baseY: 0.36, moveX: 0.05, moveY: 0, speed: 1.6 },
      { x: 0.58, y: 0.34, w: 0.22, h: 16, baseX: 0.58, baseY: 0.34, moveX: -0.05, moveY: 0, speed: 1.6 }
    ],
    spawn: { x: 0.10, y: 0.75 },
    exitNode: { x: 0.72, y: 0.25 }
  }
];
