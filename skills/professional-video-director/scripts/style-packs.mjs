#!/usr/bin/env node
/**
 * 14 Unified One-Command Reel & Promo Style Packs for professional-video-director.
 * Zero dependencies, zero network calls.
 *
 * Each Style Pack locks together:
 *  - FFmpeg color grade filter chain
 *  - Kinetic ASS / Remotion caption styling (font, pill box vs outline, colors, motion pop)
 *  - Cut pacing (silence threshold, punch-in cadence, zoom ceiling)
 *  - Voice polish & SFX profile
 *  - HTML/CSS Motion Engine theme tokens (for render-html-motion.mjs)
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

export const STYLE_PACKS = {
  "acid-night": {
    id: "acid-night",
    label: "Acid Night",
    summary: "Electric neon-lime captions, high-contrast dark cyber grade, fast 3.5s punch-ins",
    bestFor: "AI demos, tech hooks, dev reels, late-night coding & viral explainers",
    colorFilter:
      "eq=contrast=1.15:brightness=-0.03:saturation=1.08,colorbalance=rs=-0.03:gs=0.01:bs=0.04:rm=-0.02:bm=0.03,unsharp=3:3:0.5:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.2,
      breathPadSec: 0.07,
      punchInEverySec: 3.5,
      punchInScale: 1.22,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "soft-pop",
      transition: "subtle-whoosh",
      accent: "hook-hit",
      gainDb: -18,
    },
    caption: {
      fontName: "Segoe UI Black",
      fallbackFonts: ["Montserrat Black", "Arial Black", "DejaVu Sans Bold"],
      fontSize916: 74,
      fontSize169: 58,
      bold: 1,
      italic: 0,
      uppercase: true,
      borderStyle: 3, // Opaque rounded-look dark pill behind text
      baseAssColor: "&H00F8FAFC", // #F8FAFC
      activeAssColor: "&H0035E6A3", // #A3E635 neon lime (BBGGRR)
      pivotAssColor: "&H0035E6A3",
      outlineColor: "&H28100A06", // Dark translucent obsidian box
      backColor: "&H90000000",
      outline: 14, // Padding around BorderStyle=3 box
      shadow: 0,
      blur: 0.6,
      maxWords: 3,
      entranceTags: "\\fscx90\\fscy90\\t(0,70,\\fscx105\\fscy105)\\t(70,120,\\fscx100\\fscy100)",
      activeWordScale: 112,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#05070d",
      surface: "rgba(10, 15, 28, 0.88)",
      border: "rgba(163, 230, 53, 0.42)",
      text: "#f8fafc",
      accent: "#a3e635",
      secondary: "#38bdf8",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
    },
  },

  "copper-luxe": {
    id: "copper-luxe",
    label: "Copper Luxe",
    summary: "Warm editorial copper-amber grade, refined serif typography, warm gold highlights",
    bestFor: "Founder stories, luxury brands, essays, cinematic documentaries",
    colorFilter:
      "eq=contrast=1.09:brightness=0.01:saturation=1.02,colorbalance=rs=0.05:gs=0.01:bs=-0.04:rm=0.03:bm=-0.03,unsharp=3:3:0.35:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.28,
      breathPadSec: 0.09,
      punchInEverySec: 5.5,
      punchInScale: 1.15,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "subtle-whoosh",
      transition: "subtle-whoosh",
      accent: "soft-pop",
      gainDb: -20,
    },
    caption: {
      fontName: "Georgia",
      fallbackFonts: ["Playfair Display", "Times New Roman", "DejaVu Serif"],
      fontSize916: 64,
      fontSize169: 52,
      bold: 1,
      italic: 0,
      uppercase: false,
      borderStyle: 1,
      baseAssColor: "&H00EAEFF5", // warm ivory
      activeAssColor: "&H0073C8E7", // #E7C873 warm gold (BBGGRR)
      pivotAssColor: "&H005A9BE8", // copper amber
      outlineColor: "&H0014100D",
      backColor: "&H65000000",
      outline: 2.2,
      shadow: 3,
      blur: 1.4,
      maxWords: 4,
      entranceTags: "\\fad(110,70)\\fscx96\\fscy96\\t(0,110,\\fscx100\\fscy100)",
      activeWordScale: 105,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#0e0a08",
      surface: "rgba(28, 20, 15, 0.86)",
      border: "rgba(231, 200, 115, 0.38)",
      text: "#f5efe6",
      accent: "#e7c873",
      secondary: "#d97706",
      fontHeading: "Georgia, serif",
    },
  },

  "tech-flash": {
    id: "tech-flash",
    label: "Tech Flash",
    summary: "Crisp high-clarity grade, fast white product cards, snappy 3.0s UI rhythm",
    bestFor: "SaaS launches, product demos, GitHub repo promos, app showcases",
    colorFilter:
      "eq=contrast=1.08:brightness=0.03:saturation=1.06,unsharp=3:3:0.5:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.2,
      breathPadSec: 0.07,
      punchInEverySec: 3.0,
      punchInScale: 1.18,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "ui-click",
      transition: "subtle-whoosh",
      accent: "soft-pop",
      gainDb: -18,
    },
    caption: {
      fontName: "Segoe UI Semibold",
      fallbackFonts: ["Inter", "Helvetica Neue", "DejaVu Sans"],
      fontSize916: 66,
      fontSize169: 52,
      bold: 1,
      italic: 0,
      uppercase: false,
      borderStyle: 3, // Crisp white product pill card
      baseAssColor: "&H002A170F", // #0F172A deep slate text on white pill
      activeAssColor: "&H00E98402", // #0284E9 electric sky blue active
      pivotAssColor: "&H00E5464F", // indigo-violet pivot
      outlineColor: "&H10FFFFFF", // Crisp white card pill
      backColor: "&H60000000",
      outline: 14,
      shadow: 0,
      blur: 0.4,
      maxWords: 3,
      entranceTags: "\\fscx92\\fscy92\\t(0,65,\\fscx102\\fscy102)\\t(65,110,\\fscx100\\fscy100)",
      activeWordScale: 108,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#f8fafc",
      surface: "rgba(255, 255, 255, 0.94)",
      border: "rgba(15, 23, 42, 0.14)",
      text: "#0f172a",
      accent: "#0284c7",
      secondary: "#6366f1",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
    },
  },

  "hot-mic": {
    id: "hot-mic",
    label: "Hot Mic",
    summary: "Podcast broadcast grade, aggressive multi-speaker punch-ins & speaker-colored captions",
    bestFor: "Podcast clips, interviews, debates, 2-speaker panels",
    colorFilter:
      "eq=contrast=1.1:brightness=0.01:saturation=1.04,unsharp=3:3:0.45:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.2,
      breathPadSec: 0.075,
      punchInEverySec: 4.0,
      punchInScale: 1.2,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "soft-pop",
      transition: "soft-pop",
      accent: "subtle-whoosh",
      gainDb: -19,
    },
    caption: {
      fontName: "Segoe UI Black",
      fallbackFonts: ["Montserrat Black", "Arial Black", "DejaVu Sans Bold"],
      fontSize916: 72,
      fontSize169: 56,
      bold: 1,
      italic: 0,
      uppercase: true,
      borderStyle: 1,
      baseAssColor: "&H00FFFFFF",
      activeAssColor: "&H00F8BD38", // #38BDF8 cyan (auto-rotates per speaker)
      pivotAssColor: "&H0024BFFB", // #FBBF24 amber
      outlineColor: "&H000B0B0B",
      backColor: "&H88000000",
      outline: 5,
      shadow: 4,
      blur: 0.8,
      maxWords: 3,
      entranceTags: "\\fscx90\\fscy90\\t(0,70,\\fscx104\\fscy104)\\t(70,120,\\fscx100\\fscy100)",
      activeWordScale: 110,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#090b12",
      surface: "rgba(18, 22, 34, 0.9)",
      border: "rgba(56, 189, 248, 0.4)",
      text: "#ffffff",
      accent: "#38bdf8",
      secondary: "#fbbf24",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
    },
  },

  "money-motion": {
    id: "money-motion",
    label: "Money Motion",
    summary: "Rich emerald-gold finance grade, stacked gold/green stat callouts & punchy cash-hit SFX",
    bestFor: "Business metrics, SaaS revenue, finance, growth & ROI breakdowns",
    colorFilter:
      "eq=contrast=1.12:brightness=-0.01:saturation=1.08,colorbalance=rs=-0.01:gs=0.03:bs=-0.02:rh=0.02:bh=-0.02,unsharp=3:3:0.45:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.22,
      breathPadSec: 0.075,
      punchInEverySec: 3.5,
      punchInScale: 1.2,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "cash-hit",
      transition: "subtle-whoosh",
      accent: "hook-hit",
      gainDb: -17,
    },
    caption: {
      fontName: "Segoe UI Black",
      fallbackFonts: ["Montserrat Black", "Impact", "DejaVu Sans Bold"],
      fontSize916: 76,
      fontSize169: 60,
      bold: 1,
      italic: 0,
      uppercase: true,
      borderStyle: 3,
      baseAssColor: "&H00FFFFFF",
      activeAssColor: "&H005EC522", // #22C55E money green (BBGGRR)
      pivotAssColor: "&H0015CCFA", // #FACC15 gold for numbers & money words
      outlineColor: "&H240A180D", // Deep emerald-black pill
      backColor: "&H90000000",
      outline: 14,
      shadow: 0,
      blur: 0.6,
      maxWords: 3,
      entranceTags: "\\fscx88\\fscy88\\t(0,65,\\fscx107\\fscy107)\\t(65,120,\\fscx100\\fscy100)",
      activeWordScale: 114,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#04110b",
      surface: "rgba(9, 28, 19, 0.9)",
      border: "rgba(34, 197, 94, 0.45)",
      text: "#f8fafc",
      accent: "#22c55e",
      secondary: "#facc15",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
    },
  },

  "mindset-cut": {
    id: "mindset-cut",
    label: "Mindset Cut",
    summary: "Moody high-contrast motivational grade, rapid 2.5s cuts, giant ALL-CAPS orange/white impact",
    bestFor: "Motivation, discipline reels, intense hooks, manifesto edits",
    colorFilter:
      "eq=contrast=1.18:brightness=-0.03:saturation=0.84,colorbalance=rs=-0.02:bs=0.04:rh=0.03:bh=-0.02,unsharp=3:3:0.55:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.18,
      breathPadSec: 0.06,
      punchInEverySec: 2.5,
      punchInScale: 1.24,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "hook-hit",
      transition: "subtle-whoosh",
      accent: "hook-hit",
      gainDb: -16,
    },
    caption: {
      fontName: "Impact",
      fallbackFonts: ["Anton", "Segoe UI Black", "DejaVu Sans Bold"],
      fontSize916: 84,
      fontSize169: 66,
      bold: 1,
      italic: 0,
      uppercase: true,
      borderStyle: 1,
      baseAssColor: "&H00FFFFFF",
      activeAssColor: "&H001673F9", // #F97316 fiery orange (BBGGRR)
      pivotAssColor: "&H0015CCFA", // #FACC15 gold
      outlineColor: "&H00050505",
      backColor: "&H96000000",
      outline: 6,
      shadow: 5,
      blur: 0.9,
      maxWords: 2,
      alignment: 5, // High-impact center-screen punch
      entranceTags: "\\fscx84\\fscy84\\t(0,60,\\fscx108\\fscy108)\\t(60,115,\\fscx100\\fscy100)",
      activeWordScale: 114,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#060608",
      surface: "rgba(16, 16, 20, 0.9)",
      border: "rgba(249, 115, 22, 0.48)",
      text: "#ffffff",
      accent: "#f97316",
      secondary: "#facc15",
      fontHeading: "Impact, PlusJakartaSans, sans-serif",
    },
  },

  "glass-vox": {
    id: "glass-vox",
    label: "Glass Vox",
    summary: "Editorial Vox-style frosted glass caption pills, paper-cutout cards & smooth sky glow",
    bestFor: "Explainers, educational breakdowns, journalism, case studies",
    colorFilter:
      "eq=contrast=1.06:brightness=0.02:saturation=1.04,unsharp=3:3:0.38:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.25,
      breathPadSec: 0.08,
      punchInEverySec: 4.5,
      punchInScale: 1.16,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "subtle-whoosh",
      transition: "subtle-whoosh",
      accent: "ui-click",
      gainDb: -19,
    },
    caption: {
      fontName: "Segoe UI Semibold",
      fallbackFonts: ["Plus Jakarta Sans", "Inter", "DejaVu Sans"],
      fontSize916: 66,
      fontSize169: 54,
      bold: 1,
      italic: 0,
      uppercase: false,
      borderStyle: 3, // Translucent frosted glass obsidian pill
      baseAssColor: "&H00FCF8F8",
      activeAssColor: "&H00F8BD38", // #38BDF8 sky glow
      pivotAssColor: "&H0024BFFB", // #FBBF24 warm amber
      outlineColor: "&H3A1E150F", // Semi-transparent frosted glass box
      backColor: "&H70000000",
      outline: 15,
      shadow: 0,
      blur: 0.7,
      maxWords: 4,
      entranceTags: "\\fad(80,60)\\fscx96\\fscy96\\t(0,85,\\fscx100\\fscy100)",
      activeWordScale: 106,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#040814",
      surface: "rgba(15, 23, 42, 0.76)",
      border: "rgba(148, 163, 184, 0.34)",
      text: "#f8fafc",
      accent: "#38bdf8",
      secondary: "#a855f7",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
    },
  },

  "cine-yellow": {
    id: "cine-yellow",
    label: "Cine Yellow",
    summary: "Anamorphic teal-orange cinematic grade, iconic bold cinema yellow subtitles & measured pacing",
    bestFor: "Short films, travel reels, storytelling, YouTube essays & cinema vlogs",
    colorFilter:
      "eq=contrast=1.13:brightness=-0.02:saturation=0.96,colorbalance=rs=-0.03:gs=0.0:bs=0.04:rh=0.04:gh=0.01:bh=-0.03,unsharp=3:3:0.35:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.3,
      breathPadSec: 0.095,
      punchInEverySec: 6.0,
      punchInScale: 1.12,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "hook-hit",
      transition: "subtle-whoosh",
      accent: "subtle-whoosh",
      gainDb: -20,
    },
    caption: {
      fontName: "Segoe UI",
      fallbackFonts: ["Helvetica Neue", "Inter", "DejaVu Sans"],
      fontSize916: 66,
      fontSize169: 54,
      bold: 1,
      italic: 1, // Classic cinema subtitle flair
      uppercase: false,
      borderStyle: 1,
      baseAssColor: "&H0015CCFA", // #FACC15 classic cinema yellow
      activeAssColor: "&H00FFFFFF", // Crisp white active highlight
      pivotAssColor: "&H00FFFFFF",
      outlineColor: "&H00080808",
      backColor: "&H80000000",
      outline: 3.2,
      shadow: 4,
      blur: 1.1,
      maxWords: 4,
      entranceTags: "\\fad(90,60)",
      activeWordScale: 105,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#050a10",
      surface: "rgba(10, 20, 30, 0.85)",
      border: "rgba(250, 204, 21, 0.42)",
      text: "#fef9c3",
      accent: "#facc15",
      secondary: "#2dd4bf",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
    },
  },

  "quiet-luxury": {
    id: "quiet-luxury",
    label: "Quiet Luxury",
    summary: "Pinterest #1 aesthetic: warm off-white & charcoal, mixed Sans + Italic Luxury Serif pivot words, subtle 35mm grain",
    bestFor: "Lifestyle, luxury brands, founders, calm storytelling, aesthetic vlogs & essays",
    colorFilter:
      "eq=contrast=1.06:brightness=0.01:saturation=0.92,colorbalance=rs=0.02:gs=0.01:bs=-0.02,noise=alls=5:allf=t+u",
    pacing: {
      silenceThresholdSec: 0.3,
      breathPadSec: 0.095,
      punchInEverySec: 6.0,
      punchInScale: 1.12,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "subtle-whoosh",
      transition: "subtle-whoosh",
      accent: "soft-pop",
      gainDb: -22,
    },
    caption: {
      fontName: "Georgia",
      fallbackFonts: ["Playfair Display", "Garamond", "DejaVu Serif"],
      fontSize916: 62,
      fontSize169: 50,
      bold: 0,
      italic: 0,
      uppercase: false,
      borderStyle: 1,
      baseAssColor: "&H00F4F6F9", // soft warm alabaster
      activeAssColor: "&H0091C9E6", // muted champagne gold
      pivotAssColor: "&H0091C9E6",
      outlineColor: "&H00141210",
      backColor: "&H50000000",
      outline: 1.6,
      shadow: 2.5,
      blur: 1.6,
      maxWords: 4,
      entranceTags: "\\fad(120,80)\\fscx97\\fscy97\\t(0,120,\\fscx100\\fscy100)",
      activeWordScale: 103,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#0e0d0c",
      surface: "rgba(20, 19, 17, 0.72)",
      border: "rgba(230, 201, 145, 0.34)",
      text: "#f6f3ee",
      accent: "#e6c991",
      secondary: "#d4b483",
      fontHeading: "Segoe UI, Helvetica Neue, sans-serif",
      mixedSerifPivot: true,
      halation: true,
    },
  },

  "film-35mm": {
    id: "film-35mm",
    label: "Film 35mm",
    summary: "Kodak/Fuji teal-shadow & golden-highlight film emulation with authentic 35mm grain and warm halation captions",
    bestFor: "Travel reels, slow-living B-roll, short films, poetic narration & cinematic diaries",
    colorFilter:
      "eq=contrast=1.11:brightness=-0.01:saturation=0.93,colorbalance=rs=-0.03:gs=0.01:bs=0.04:rh=0.04:gh=0.02:bh=-0.03,noise=alls=8:allf=t+u",
    pacing: {
      silenceThresholdSec: 0.32,
      breathPadSec: 0.1,
      punchInEverySec: 6.5,
      punchInScale: 1.12,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "subtle-whoosh",
      transition: "subtle-whoosh",
      accent: "hook-hit",
      gainDb: -21,
    },
    caption: {
      fontName: "Georgia",
      fallbackFonts: ["Bodoni Moda", "Playfair Display", "DejaVu Serif"],
      fontSize916: 62,
      fontSize169: 50,
      bold: 1,
      italic: 1,
      uppercase: false,
      borderStyle: 1,
      baseAssColor: "&H00E8F1F8", // warm cream
      activeAssColor: "&H005CB6F6", // warm film amber
      pivotAssColor: "&H005CB6F6",
      outlineColor: "&H000D0B09",
      backColor: "&H60000000",
      outline: 2.0,
      shadow: 3.5,
      blur: 1.8,
      maxWords: 4,
      entranceTags: "\\fad(130,90)",
      activeWordScale: 104,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#0b0d0f",
      surface: "rgba(18, 17, 15, 0.74)",
      border: "rgba(246, 182, 92, 0.35)",
      text: "#f8f1e8",
      accent: "#f6b65c",
      secondary: "#6ee7b7",
      fontHeading: "Georgia, Times New Roman, serif",
      mixedSerifPivot: true,
      halation: true,
    },
  },

  "paper-editorial": {
    id: "paper-editorial",
    label: "Paper Editorial",
    summary: "Ali Abdaal + Vox Pinterest cutout aesthetic: warm newsprint cards, ink typography, terracotta & italic serif pivots",
    bestFor: "Video essays, explainers, tutorials, educational Reels, productivity & case studies",
    colorFilter:
      "eq=contrast=1.06:brightness=0.02:saturation=1.02,unsharp=3:3:0.38:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.24,
      breathPadSec: 0.08,
      punchInEverySec: 4.2,
      punchInScale: 1.16,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "ui-click",
      transition: "subtle-whoosh",
      accent: "soft-pop",
      gainDb: -19,
    },
    caption: {
      fontName: "Segoe UI Semibold",
      fallbackFonts: ["Inter", "Helvetica Neue", "DejaVu Sans"],
      fontSize916: 64,
      fontSize169: 52,
      bold: 1,
      italic: 0,
      uppercase: false,
      borderStyle: 3, // Warm newsprint cutout card pill
      baseAssColor: "&H001B1818", // #18181B crisp charcoal ink
      activeAssColor: "&H000C41C2", // #C2410C warm editorial terracotta (BBGGRR)
      pivotAssColor: "&H000C41C2",
      outlineColor: "&H0CF2F7FA", // #FAF7F2 warm editorial paper card
      backColor: "&H65000000",
      outline: 15,
      shadow: 0,
      blur: 0.4,
      maxWords: 4,
      entranceTags: "\\fscx95\\fscy95\\t(0,85,\\fscx100\\fscy100)",
      activeWordScale: 106,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#faf7f2",
      surface: "rgba(250, 247, 242, 0.95)",
      border: "rgba(24, 24, 27, 0.22)",
      text: "#18181b",
      accent: "#c2410c",
      secondary: "#4d7c0f",
      fontHeading: "Segoe UI, Helvetica Neue, sans-serif",
      paperCutout: true,
      mixedSerifPivot: true,
    },
  },

  "crimson-noir": {
    id: "crimson-noir",
    label: "Crimson Noir",
    summary: "Pinterest raw-to-edit dark studio look: moody charcoal-crimson grade, [REC] viewfinder HUD, white sans + vivid crimson italic accents & dark frosted alert pills",
    bestFor: "High-retention podcast intros, dark studio talking heads, warning/problem hooks, raw-to-edit reels",
    colorFilter:
      "eq=contrast=1.14:brightness=-0.02:saturation=0.98,colorbalance=rs=0.02:gs=-0.02:bs=-0.01:rh=0.02:bh=-0.01,unsharp=3:3:0.5:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.2,
      breathPadSec: 0.07,
      punchInEverySec: 3.2,
      punchInScale: 1.22,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "soft-pop",
      transition: "subtle-whoosh",
      accent: "hook-hit",
      gainDb: -17,
    },
    caption: {
      fontName: "Segoe UI Black",
      fallbackFonts: ["Montserrat Black", "Arial Black", "DejaVu Sans Bold"],
      fontSize916: 74,
      fontSize169: 58,
      bold: 1,
      italic: 0,
      uppercase: true,
      borderStyle: 1,
      baseAssColor: "&H00FFFFFF",
      activeAssColor: "&H004444EF", // #EF4444 vivid crimson (BBGGRR)
      pivotAssColor: "&H004444EF",
      outlineColor: "&H0009090B",
      backColor: "&H96000000",
      outline: 5,
      shadow: 5,
      blur: 1.0,
      maxWords: 3,
      entranceTags: "\\fscx88\\fscy88\\t(0,65,\\fscx106\\fscy106)\\t(65,115,\\fscx100\\fscy100)",
      activeWordScale: 115,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#09070a",
      surface: "rgba(18, 12, 16, 0.84)",
      border: "rgba(239, 68, 68, 0.48)",
      text: "#ffffff",
      accent: "#ef4444",
      secondary: "#f87171",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
      mixedSerifPivot: true,
      stackedHierarchy: true,
      recHud: true,
      hudAlertCards: true,
      halation: true,
      beforeAfterTheme: "dark-topo",
    },
  },

  "cobalt-studio": {
    id: "cobalt-studio",
    label: "Cobalt Studio",
    summary: "Pinterest viral creator blue-glow studio grade with 3-tier stacked kinetic hierarchy (context -> glowing italic emphasis -> punch)",
    bestFor: "Personal brand reels, creator authority hooks, Nexcut-style raw-to-edit transformations, tech founders",
    colorFilter:
      "eq=contrast=1.13:brightness=-0.01:saturation=1.06,colorbalance=rs=-0.04:gs=0.0:bs=0.06:rm=-0.02:bm=0.04:rh=0.02,unsharp=3:3:0.5:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.22,
      breathPadSec: 0.075,
      punchInEverySec: 3.6,
      punchInScale: 1.2,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "soft-pop",
      transition: "subtle-whoosh",
      accent: "hook-hit",
      gainDb: -18,
    },
    caption: {
      fontName: "Segoe UI Black",
      fallbackFonts: ["Plus Jakarta Sans", "Montserrat Black", "DejaVu Sans Bold"],
      fontSize916: 72,
      fontSize169: 56,
      bold: 1,
      italic: 0,
      uppercase: false,
      borderStyle: 1,
      baseAssColor: "&H00FEF8F0", // crisp ice white
      activeAssColor: "&H00FAA560", // #60A5FA electric cobalt glow (BBGGRR)
      pivotAssColor: "&H00FEF2E0", // bright ice-blue highlight
      outlineColor: "&H00140A05",
      backColor: "&H88000000",
      outline: 4,
      shadow: 5,
      blur: 1.3,
      maxWords: 3,
      entranceTags: "\\fscx90\\fscy90\\t(0,70,\\fscx105\\fscy105)\\t(70,120,\\fscx100\\fscy100)",
      activeWordScale: 116,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#050918",
      surface: "rgba(10, 18, 42, 0.80)",
      border: "rgba(96, 165, 250, 0.44)",
      text: "#f8fafc",
      accent: "#60a5fa",
      secondary: "#c4b5fd",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
      mixedSerifPivot: true,
      stackedHierarchy: true,
      halation: true,
      beforeAfterTheme: "cobalt-glow",
    },
  },

  "amber-authority": {
    id: "amber-authority",
    label: "Amber Authority",
    summary: "Pinterest raw-to-edit warm golden studio transformation with deep shadows, alabaster captions & circular glowing golden stat emblems",
    bestFor: "Coaching & authority reels, client proof showcases, experience milestones, warm studio raw-to-edit transformations",
    colorFilter:
      "eq=contrast=1.14:brightness=-0.01:saturation=1.03,colorbalance=rs=0.05:gs=0.02:bs=-0.05:rm=0.04:gm=0.01:bm=-0.04:rh=0.03:bh=-0.02,unsharp=3:3:0.45:3:3:0.0",
    pacing: {
      silenceThresholdSec: 0.24,
      breathPadSec: 0.08,
      punchInEverySec: 4.0,
      punchInScale: 1.18,
      voicePolish: true,
    },
    sfxProfile: {
      primary: "cash-hit",
      transition: "subtle-whoosh",
      accent: "hook-hit",
      gainDb: -18,
    },
    caption: {
      fontName: "Segoe UI Black",
      fallbackFonts: ["Montserrat Black", "Georgia", "DejaVu Sans Bold"],
      fontSize916: 70,
      fontSize169: 56,
      bold: 1,
      italic: 0,
      uppercase: false,
      borderStyle: 3,
      baseAssColor: "&H00F4F6F9", // warm alabaster
      activeAssColor: "&H000B9EF5", // #F59E0B warm studio amber (BBGGRR)
      pivotAssColor: "&H0015CCFA", // #FACC15 glowing gold
      outlineColor: "&H2A080C16", // deep warm espresso obsidian pill
      backColor: "&H88000000",
      outline: 14,
      shadow: 0,
      blur: 0.8,
      maxWords: 3,
      entranceTags: "\\fscx92\\fscy92\\t(0,70,\\fscx104\\fscy104)\\t(70,120,\\fscx100\\fscy100)",
      activeWordScale: 112,
      karaoke: false,
    },
    htmlTheme: {
      bg: "#0c0905",
      surface: "rgba(24, 17, 8, 0.84)",
      border: "rgba(245, 158, 11, 0.48)",
      text: "#faf5eb",
      accent: "#f59e0b",
      secondary: "#facc15",
      fontHeading: "PlusJakartaSans, Segoe UI, sans-serif",
      stackedHierarchy: true,
      circularStatBadge: true,
      halation: true,
      beforeAfterTheme: "amber-glow",
    },
  },
};

export const STYLE_PACK_NAMES = Object.keys(STYLE_PACKS);

export function getStylePack(name) {
  if (!name) return null;
  const key = String(name).trim().toLowerCase().replace(/^\//, "");
  const pack = STYLE_PACKS[key];
  if (!pack) {
    throw new Error(`Unknown style pack "${name}". Valid: ${STYLE_PACK_NAMES.join(", ")}`);
  }
  return pack;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes("--help")) {
    console.log(
      `Usage: node style-packs.mjs [--list] [--get <${STYLE_PACK_NAMES.join("|")}>]`
    );
    process.exit(0);
  }
  const getIdx = args.indexOf("--get");
  if (getIdx !== -1 && args[getIdx + 1]) {
    console.log(JSON.stringify(getStylePack(args[getIdx + 1]), null, 2));
    process.exit(0);
  }
  console.log(
    JSON.stringify(
      {
        count: STYLE_PACK_NAMES.length,
        packs: STYLE_PACK_NAMES.map((id) => ({
          id,
          command: `/${id}`,
          label: STYLE_PACKS[id].label,
          summary: STYLE_PACKS[id].summary,
          bestFor: STYLE_PACKS[id].bestFor,
        })),
      },
      null,
      2
    )
  );
}
