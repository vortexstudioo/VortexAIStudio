gerar("Escreva um texto inspirador para meu app");

async function gerar(prompt: string) {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  const data = await res.json();
  console.log("Resposta:", data);
  return data;
}

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import type { Mode, CreateFunction, EditFunction, FunctionCardData, AdVariation, AdTemplate, LogoStyle, ProPhotoStyle, StylePresetData, AIConversationState, AIConversationMessage, VortexAssistantMessage, HistoryItem } from './types';
import { GoogleGenAI, Chat } from "@google/genai";
import { generateImageApi } from './services/geminiService';

// To inform TypeScript about the global variables from the CDN scripts
declare var JSZip: any;
declare var saveAs: (blob: Blob, filename: string) => void;

// Logo Component
const Logo: React.FC = () => (
    <div className="flex items-center gap-3 group" aria-label="Vortex Studio">
        <svg width="40" height="40" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="group-hover:scale-110 group-hover:drop-shadow-[0_0_10px_rgba(56,189,248,0.5)] transition-all duration-300">
            <defs>
                <linearGradient id="vortex-gradient" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#67e8f9"/>
                    <stop offset="1" stopColor="#0ea5e9"/>
                </linearGradient>
            </defs>
            <path d="M175 100C175 141.421 141.421 175 100 175C58.5786 175 25 141.421 25 100C25 58.5786 58.5786 25 100 25C128.816 25 153.864 41.2581 166.5 64" stroke="url(#vortex-gradient)" strokeWidth="24" strokeLinecap="round"/>
            <path d="M140 100C140 122.091 122.091 140 100 140C77.9086 140 60 122.091 60 100C60 77.9086 77.9086 60 100 60C114.805 60 127.678 68.8553 134.5 81" stroke="url(#vortex-gradient)" strokeWidth="18" strokeLinecap="round"/>
            <path d="M115 100C115 108.284 108.284 115 100 115C91.7157 115 85 108.284 85 100C85 94.0202 88.0121 88.8953 92.5 86" stroke="url(#vortex-gradient)" strokeWidth="12" strokeLinecap="round"/>
        </svg>
        <div aria-hidden="true">
             <span className="text-2xl font-bold text-slate-800 dark:text-white tracking-wide block">VORTEX</span>
             <span className="text-sm font-medium text-slate-500 dark:text-slate-300 tracking-[0.2em] block">STUDIO</span>
        </div>
    </div>
);

// SVGs as React Components
const PromptIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19h16M6 3h12v14H6z"/><path d="M8 7h8M8 11h8"/>
  </svg>
);
const TextIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 6h16M10 6v12M14 6v12M6 18h12"/>
  </svg>
);
const PackagingIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 16h2a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-5L9 3H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2"/>
        <rect x="8" y="12" width="8" height="4" rx="1"/>
    </svg>
);
const MockupIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <polyline points="21 15 16 10 5 21"></polyline>
    </svg>
);
const ProductDesignIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        <path d="M3.27 6.96 12 12.01l8.73-5.05"/>
        <path d="M12 22.08V12"/>
        <path d="M18 8.5 17 11l-2.5-1 2.5-1 1-2.5 1 2.5z"/>
    </svg>
);
const StudioObjectIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7.5 21h9"/>
        <path d="M9 17v-2.17a2 2 0 0 1 .58-1.42l4.83-4.81a2 2 0 0 1 2.83 0l1.18 1.18a2 2 0 0 1 0 2.83l-4.81 4.83A2 2 0 0 1 12.17 17H10a1 1 0 0 0-1 1z"/>
        <path d="m12 3-1.41 1.41"/>
        <path d="M5.64 5.64l1.41 1.41"/>
        <path d="M18.36 5.64l-1.41 1.41"/>
    </svg>
);
const AddRemoveIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 5v14M5 12h14"/>
    </svg>
);
const RetouchIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 22l6-6"/><path d="M3 16l5 5"/><path d="M14.5 2.5l7 7-9.5 9.5H5v-7z"/>
    </svg>
);
const MagicEditIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2.5a2.5 2.5 0 0 1 3.5 3.5L8.5 17.5l-4 1 1-4Z"/>
        <path d="M15 5l4 4"/>
        <path d="M6 2L7 4"/>
        <path d="M2 6l2-1"/>
        <path d="M22 18l-2 1"/>
        <path d="M18 22l1-2"/>
    </svg>
);
const StyleIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a9 9 0 0 0-9 9c0 4.97 4.03 9 9 9s9-4.03 9-9" />
        <path d="M20.59 7.41a2 2 0 0 0-2.83 0L15 10.17l-1.59-1.58a2 2 0 0 0-2.83 0L2 17.17V21h3.83l8.58-8.59.01-.01L20.59 7.41z" />
    </svg>
);
const ComposeIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="7" width="10" height="10" rx="1"/><rect x="11" y="3" width="10" height="10" rx="1"/>
    </svg>
);
const ImproveIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
);
const RemoveBgIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a4.5 4.5 0 0 0-4.5 4.5v0a4.5 4.5 0 0 0 4.5 4.5v0a4.5 4.5 0 0 0 4.5-4.5v0A4.5 4.5 0 0 0 12 2z"/>
        <path d="M16.5 13.5a9 9 0 0 1-9 0"/>
        <path d="M3 21V16a3 3 0 0 1 3-3h1m11 0h1a3 3 0 0 1 3 3v5"/>
        <path d="M21 3.5v0a2.5 2.5 0 0 0-2.5-2.5h-1m-10.5 0h-1A2.5 2.5 0 0 0 3.5 3.5v0m0 17.5v0a2.5 2.5 0 0 0 2.5 2.5h1m10.5 0h1a2.5 2.5 0 0 0 2.5-2.5v0" strokeDasharray="2 2" />
    </svg>
);

const SalesAdIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/><path d="M12 16v-9"/><path d="m9 10 3-3 3 3"/><path d="M3.5 3.5h17v4h-17z"/>
    </svg>
);

const ProfessionalIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
        <path d="M18 20a6 6 0 0 0-12 0" />
        <rect x="3" y="3" width="18" height="18" rx="2" />
    </svg>
);

const VideoIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 5.25a2.25 2.25 0 0 0-2.25-2.25H4.25A2.25 2.25 0 0 0 2 5.25v13.5A2.25 2.25 0 0 0 4.25 21h15.5A2.25 2.25 0 0 0 22 18.75V5.25z" />
        <path d="m14 12-4-2.5v5L14 12z" />
    </svg>
);

const GridIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="14" y="14" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
    </svg>
);

const UploadIcon: React.FC = () => (
    <svg className="w-8 h-8 mb-3 text-slate-400 dark:text-slate-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
    </svg>
);

// Mockup Template Icons
const TshirtIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99 .84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"></path>
    </svg>
);
const MugIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 11h2a3 3 0 1 0 0-6h-2m-8 0H4v8c0 1.1.9 2 2 2h6a2 2 0 0 0 2-2V5z"></path>
    </svg>
);
const PosterIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 3h16v18L12 16l-8 5V3z"></path>
    </svg>
);
const BookCoverIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20v2H6.5A2.5 2.5 0 0 1 4 16.5v-11A2.5 2.5 0 0 1 6.5 3H20v14H6.5A2.5 2.5 0 0 1 4 14.5v-1z"></path><path d="M12 3v14"></path>
    </svg>
);
const SmartphoneIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="2" width="12" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line>
    </svg>
);
const BusinessCardIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="6" width="20" height="12" rx="2"></rect><line x1="7" y1="10" x2="7" y2="10"></line><line x1="12" y1="10" x2="17" y2="10"></line><line x1="12" y1="14" x2="17" y2="14"></line>
    </svg>
);

// Packaging Template Icons
const CanIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 8v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/>
        <path d="M5 8a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4"/>
    </svg>
);
const BottleIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 21h8a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z"/>
        <path d="M10 7V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3"/>
        <path d="M10 4h4"/>
    </svg>
);
const BoxIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        <path d="m3.27 6.96 8.73 5.05 8.73-5.05"/>
        <path d="M12 22.08V12"/>
    </svg>
);
const PouchIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5V6.5a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 6.5v13A2.5 2.5 0 0 1 17.5 22h-11A2.5 2.5 0 0 1 4 19.5z"/>
        <path d="M8 8h8"/>
    </svg>
);
const TubeIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 3h-2a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z"/>
        <path d="M7 21v-5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v5"/>
    </svg>
);
const JarIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 3h8"/>
        <path d="M8 3v4c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V3"/>
        <path d="M5 9h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9z"/>
    </svg>
);


// Ad Template Icons
const ProductIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4H6z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
);
const PromotionIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a6 6 0 0 1-12 0"/><path d="M9 9V3l-4 6h5"/><path d="M3 15a6 6 0 0 1 12 0"/>
    </svg>
);

// Logo Style Icons
const MinimalistIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h16"/>
    </svg>
);
const ModernIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16v16z"/>
    </svg>
);
const VintageIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 1 0 10 10c0-2-1-4-3-5"/><path d="M12 2a10 10 0 1 1-10 10c0-2 1-4 3-5"/>
    </svg>
);
const PlayfulIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2c3.5 0 6.5 3 6.5 6.5c0 2.5-1.5 4.5-4 5.5c-2.5 1-4.5 2.5-4.5 5.5C10 21 11.5 22 12 22s2-1 2-1.5"/>
    </svg>
);
const ElegantIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4c4 4 4 12 16 16"/><path d="M20 20c-4-4-4-12-16-16"/>
    </svg>
);
const GeometricIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l10 10-10 10L2 12z"/>
    </svg>
);

// Style Preset Icons
const CinematicIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect><line x1="7" y1="2" x2="7" y2="22"></line><line x1="17" y1="2" x2="17" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="2" y1="7" x2="7" y2="7"></line><line x1="2" y1="17" x2="7" y2="17"></line><line x1="17" y1="17" x2="22" y2="17"></line><line x1="17" y1="7" x2="22" y2="7"></line>
    </svg>
);
const WatercolorIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="m21.25 2-1.62 1.62c-1.25 1.25-1.25 3.28 0 4.53L21 9.5l-1.5-1.5-3.13 3.13c-1.25 1.25-3.28 1.25-4.53 0L10.25 9.5l-1.5-1.5-3.12 3.12c-1.25 1.25-1.25 3.28 0 4.53L5.5 17.5l-1.5-1.5-1.63 1.63c-1.25 1.25-1.25 3.28 0 4.53l1.62 1.62c1.25 1.25 3.28 1.25 4.53 0L10.5 22l1.5 1.5 3.13-3.13c1.25 1.25 3.28-1.25 4.53 0l1.62 1.62 1.5 1.5 3.12-3.12c1.25-1.25 1.25-3.28 0-4.53l-1.62-1.62-1.5 1.5-3.13-3.13c-1.25-1.25-3.28-1.25-4.53 0l-1.62-1.62-1.5-1.5 3.12-3.12c1.25-1.25 1.25-3.28 0-4.53L17.5 2Z"/>
    </svg>
);
const NeonIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 4h4v4h-4z"/><path d="M18 12h2v2h-2z"/><path d="m14 13-1-1"/><path d="M12 18h2v2h-2z"/><path d="M14 16h-2v-2"/><path d="m4 4 4 4"/><path d="m10 4-4 4"/><path d="M4 14h6v6H4z"/>
    </svg>
);
const VintagePresetIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M14 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M21 8H3v10c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8Z"/><path d="m7 5 3-3 3 3"/><path d="M12 14v-2"/><path d="M12 8V5"/>
    </svg>
);
const ThreeDIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="m21 2-9 9-9-9"/><path d="M3 10v11"/><path d="M12 11v11"/><path d="M21 10v11"/>
    </svg>
);
const PencilIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497L21.174 6.812z"/><path d="m15 5 4 4"/>
    </svg>
);

// Logo Enhancement Icons
const ModernizeIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3h7v7H3z"/><path d="M14 3h7v7h-7z"/><path d="M3 14h7v7H3z"/><path d="M17 17h-3v-3h3v-3h-3v-3h3v-3h-3V8 M14 14h3v-3h-3v-3h3v-3h-3v3 M17 14h3v-3h-3v-3h3v3h-3"/>
    </svg>
);
const VectorizeIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20.59a2.5 2.5 0 0 0 3.54 0l4.95-4.95a2.5 2.5 0 0 0 0-3.54l-4.95-4.95a2.5 2.5 0 0 0-3.54 0L3.41 15.59a2.5 2.5 0 0 0 0 3.54l4.95 4.95a2.5 2.5 0 0 0 3.54 0Z"/><path d="M16 12h2"/><path d="M12 16v2"/><path d="M8 12H6"/><path d="M12 8V6"/>
    </svg>
);
const ThreeDEffectIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.73z"/><path d="M12 22v-9"/>
    </svg>
);
const MetallicIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L6.5 5.5 2 12l4.5 6.5L12 22l5.5-3.5L22 12l-4.5-6.5L12 2z"/><path d="M2.2 11.8 12 6.3l9.8 5.5"/><path d="M12 21.8V6.3"/>
    </svg>
);
const NeonStyleIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12h1m8-9v1m8 8h1M5.6 5.6l.7.7m12.1-.7-.7.7m0 11.4.7.7m-12.1-.7-.7.7"/>
    </svg>
);
const WatercolorStyleIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22a7 7 0 0 0 7-7c0-2-1-4-3-5s-3-2-3-3.5a3.5 3.5 0 0 1 3.5-3.5c1.4 0 2.5 1.1 2.5 2.5"/><path d="M12 3v19"/>
    </svg>
);

const ExpandIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
    </svg>
);

const CloseIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

const DownloadIconSvg: React.FC = () => (
     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
    </svg>
);

const DownloadAllIconSvg: React.FC = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 15V3m0 12l-4-4m4 4l4-4"/>
        <path d="M2 17a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2z"/>
    </svg>
);

// New Pro Photo Style Icons
const BriefcaseIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
    </svg>
);
const MoonIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
);
const FlameIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 20.5c-2.5-2.5-3-6-1-8.5 2-2.5 5.5-3.5 7-1.5 1.5 2-1.5 5.5-4 7.5-2.5 2-6 2.5-8 1-1.5-1-2.5-3.5-1-5 1.5-1.5 4-1.5 5.5 0"></path><path d="M12 12c-2-2-2.5-5-1-6.5s4-1.5 5.5 0c1.5 1.5 1 4.5-1 6.5-2 2-4.5 2.5-6.5 1z"></path>
    </svg>
);
const GemIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3h12l4 6-10 12L2 9z"></path><path d="M12 22V9"></path><path d="m2 9 h20"></path>
    </svg>
);
const MagazineIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 2v20h16V2H4z"></path><path d="M12 2v20"></path><path d="M4 12h8"></path><path d="M16 7h-4"></path><path d="M16 17h-4"></path>
    </svg>
);
const CameraIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle>
    </svg>
);
const LayersIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>
    </svg>
);
const MaximizeIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
    </svg>
);
const TriangleIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
    </svg>
);

// New Aspect Ratio Icons
const SquareIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
    </svg>
);
const StoryIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="2" width="12" height="20" rx="2" ry="2"></rect>
    </svg>
);
const WidescreenIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="6" width="20" height="12" rx="2" ry="2"></rect>
    </svg>
);
const PortraitIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="3" width="14" height="18" rx="2" ry="2"></rect>
    </svg>
);


const VortexPlaceholderIcon: React.FC = () => (
  <div className="relative w-24 h-24 mb-4">
    <div className="absolute inset-0 bg-gradient-to-br from-sky-400 to-cyan-400 rounded-full opacity-20 blur-2xl"></div>
    <svg width="100%" height="100%" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M175 100C175 141.421 141.421 175 100 175C58.5786 175 25 141.421 25 100C25 58.5786 58.5786 25 100 25C128.816 25 153.864 41.2581 166.5 64" stroke="url(#vortex-gradient)" strokeWidth="16" strokeLinecap="round" strokeDasharray="1 16" className="animate-[spin_10s_linear_infinite] origin-center"/>
        <path d="M140 100C140 122.091 122.091 140 100 140C77.9086 140 60 122.091 60 100C60 77.9086 77.9086 60 100 60C114.805 60 127.678 68.8553 134.5 81" stroke="url(#vortex-gradient)" strokeWidth="12" strokeLinecap="round" strokeDasharray="1 12" className="animate-[spin_8s_linear_infinite_reverse] origin-center"/>
    </svg>
  </div>
);

const VortexLoadingIcon: React.FC = () => (
    <div className="relative w-24 h-24 mb-4">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400 to-cyan-400 rounded-full opacity-30 blur-2xl animate-pulse"></div>
        <svg width="100%" height="100%" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M175 100C175 141.421 141.421 175 100 175C58.5786 175 25 141.421 25 100C25 58.5786 58.5786 25 100 25C128.816 25 153.864 41.2581 166.5 64" stroke="url(#vortex-gradient)" strokeWidth="16" strokeLinecap="round" className="animate-[spin_2s_linear_infinite] origin-center"/>
            <path d="M140 100C140 122.091 122.091 140 100 140C77.9086 140 60 122.091 60 100C60 77.9086 77.9086 60 100 60C114.805 60 127.678 68.8553 134.5 81" stroke="url(#vortex-gradient)" strokeWidth="12" strokeLinecap="round" className="opacity-70 animate-[spin_3s_linear_infinite_reverse] origin-center"/>
        </svg>
    </div>
);

const ChatLogoIcon: React.FC<{ size?: number }> = ({ size = 8 }) => (
    <div className={`flex-shrink-0 w-${size} h-${size} bg-slate-200 dark:bg-gray-900/50 rounded-full p-1 ring-1 ring-slate-300 dark:ring-white/10`}>
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
                <linearGradient id="vortex-chat-gradient" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#67e8f9"/>
                    <stop offset="1" stopColor="#0ea5e9"/>
                </linearGradient>
            </defs>
            <path d="M175 100C175 141.421 141.421 175 100 175C58.5786 175 25 141.421 25 100C25 58.5786 58.5786 25 100 25C128.816 25 153.864 41.2581 166.5 64" stroke="url(#vortex-chat-gradient)" strokeWidth="24" strokeLinecap="round"/>
            <path d="M140 100C140 122.091 122.091 140 100 140C77.9086 140 60 122.091 60 100C60 77.9086 77.9086 60 100 60C114.805 60 127.678 68.8553 134.5 81" stroke="url(#vortex-chat-gradient)" strokeWidth="18" strokeLinecap="round"/>
            <path d="M115 100C115 108.284 108.284 115 100 115C91.7157 115 85 108.284 85 100C85 94.0202 88.0121 88.8953 92.5 86" stroke="url(#vortex-chat-gradient)" strokeWidth="12" strokeLinecap="round"/>
        </svg>
    </div>
);

// New Assistant Icons
const CopyIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
);

const LightbulbIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18h6M12 22V18M5.83 11.17A6 6 0 0 1 12 4a6 6 0 0 1 6.17 7.17c0 2.2-1.33 4-3.17 4H9c-1.84 0-3.17-1.8-3.17-4Z"/>
    </svg>
);

const ChecklistIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline>
    </svg>
);

const SendIcon: React.FC = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
);

const SettingsIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06-.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
);
const PaletteIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle><path d="M12 2a10 10 0 0 0-10 10c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85v2.72c0 .27.16.59.67.5A10 10 0 0 0 12 2z"></path>
    </svg>
);
const HistoryIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
    </svg>
);
const InfoIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>
    </svg>
);
const TrashIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
);


// Helper Component for Function Cards
interface FunctionCardProps {
  data: FunctionCardData | StylePresetData;
  isActive: boolean;
  onClick: () => void;
}

const FunctionCard: React.FC<FunctionCardProps> = ({ data, isActive, onClick }) => (
  <div
    className={`relative group function-card p-3.5 rounded-xl text-center cursor-pointer bg-slate-100 dark:bg-white/5 border border-transparent hover:border-sky-500/50 text-slate-600 dark:text-gray-300 hover:text-slate-800 dark:hover:text-white transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 dark:focus-visible:ring-offset-gray-800 focus-visible:ring-sky-500 ${isActive ? 'bg-sky-500/20 border-sky-400 text-sky-600 dark:text-sky-200 ring-2 ring-sky-400/50 shadow-[0_0_20px_rgba(56,189,248,0.4)]' : 'hover:bg-slate-200/60 dark:hover:bg-white/10'}`}
    data-function={data.id}
    {...('requiresTwo' in data && data.requiresTwo ? { 'data-requires-two': 'true' } : {})}
    onClick={onClick}
    role="button"
    aria-pressed={isActive}
    tabIndex={0}
  >
    <div className="icon flex items-center justify-center mb-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
      <div className="w-[24px] h-[24px]">
        {data.icon}
      </div>
    </div>
    <div className="name text-sm font-medium">{data.name}</div>
     {'description' in data && data.description && (
        <div className="absolute bottom-full mb-2 w-max max-w-xs px-3 py-1.5 bg-gray-900/80 backdrop-blur-sm text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10 text-center left-1/2 -translate-x-1/2">
            {data.description}
        </div>
    )}
  </div>
);

// New Component for Pro Photo Style Selection
interface PhotoStyleCardProps {
  name: string;
  description: string;
  icon: React.ReactElement;
  isSelected: boolean;
  onSelect: () => void;
}

const PhotoStyleCard: React.FC<PhotoStyleCardProps> = ({ name, description, icon, isSelected, onSelect }) => (
  <div
    onClick={onSelect}
    role="button"
    aria-pressed={isSelected}
    className={`photo-style-card flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 dark:focus-visible:ring-offset-gray-800 focus-visible:ring-sky-500 ${
      isSelected
        ? 'bg-sky-500/10 border-sky-400 shadow-lg shadow-sky-500/10'
        : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
    }`}
  >
    <div className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-md transition-colors duration-300 ${isSelected ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-gray-300'}`}>
      {icon}
    </div>
    <div>
      <h4 className={`font-bold transition-colors duration-300 ${isSelected ? 'text-sky-600 dark:text-sky-300' : 'text-slate-800 dark:text-gray-200'}`}>{name}</h4>
      <p className="text-sm text-slate-500 dark:text-gray-400">{description}</p>
    </div>
  </div>
);


const FullscreenImageViewer: React.FC<{ imageUrl: string; onClose: () => void; onDownload: (url: string) => void; }> = ({ imageUrl, onClose, onDownload }) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = 'auto';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4" onClick={onClose} role="dialog" aria-modal="true">
            <div className="relative max-w-full max-h-full flex flex-col gap-6" onClick={(e) => e.stopPropagation()}>
                <img src={imageUrl} alt="Visualização em tela cheia" className="block max-w-[90vw] max-h-[80vh] object-contain rounded-lg shadow-2xl" />
                <div className="flex justify-center gap-4">
                    <button onClick={() => onDownload(imageUrl)} className="flex items-center gap-2.5 bg-sky-500 text-white font-semibold py-2.5 px-6 rounded-lg hover:bg-sky-400 transition-colors transform hover:scale-105">
                        <DownloadIconSvg />
                        <span>Baixar</span>
                    </button>
                    <button onClick={onClose} className="flex items-center gap-2.5 bg-white/20 text-white font-semibold py-2.5 px-6 rounded-lg hover:bg-white/30 transition-colors">
                        <CloseIcon />
                        <span>Fechar</span>
                    </button>
                </div>
            </div>
             <button onClick={onClose} className="absolute top-5 right-5 text-white bg-black/50 rounded-full p-2 hover:bg-black/70 transition-colors" aria-label="Fechar visualização">
                <CloseIcon />
             </button>
        </div>
    );
};

interface ProPhotoStyleData {
    id: ProPhotoStyle;
    name: string;
    description: string;
    icon: React.ReactElement;
}

const AdCopyDisplay: React.FC<{ copyText: string; onCopy: () => void; copied: boolean; }> = ({ copyText, onCopy, copied }) => {
    const parsedCopy = useMemo(() => {
        if (!copyText) return { title: '', body: '', cta: '' };
        const lines = copyText.split('\n');
        const titleLine = lines.find(l => l.toLowerCase().startsWith('título:')) || 'Título: -';
        const bodyLine = lines.find(l => l.toLowerCase().startsWith('corpo:')) || 'Corpo: -';
        const ctaLine = lines.find(l => l.toLowerCase().startsWith('cta:')) || 'CTA: -';
        return {
            title: titleLine.substring(titleLine.indexOf(':') + 1).trim(),
            body: bodyLine.substring(bodyLine.indexOf(':') + 1).trim(),
            cta: ctaLine.substring(ctaLine.indexOf(':') + 1).trim(),
        };
    }, [copyText]);

    return (
        <div className="w-full max-w-md bg-white/50 dark:bg-gray-900/40 backdrop-blur-xl ring-1 ring-black/10 dark:ring-white/10 rounded-lg p-4 text-left">
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-base font-semibold text-sky-600 dark:text-sky-300">Sugestão de Copy</h3>
                <button onClick={onCopy} className="bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white font-semibold py-1 px-2.5 rounded-md transition-all duration-200 text-xs flex items-center gap-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                    {copied ? 'Copiado!' : 'Copiar Texto'}
                </button>
            </div>
            <div className="space-y-4">
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Título</label>
                    <p className="text-slate-800 dark:text-gray-200 text-lg font-medium">{parsedCopy.title}</p>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Corpo</label>
                    <p className="text-slate-600 dark:text-gray-300 leading-relaxed text-sm">{parsedCopy.body}</p>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Chamada para Ação</label>
                    <p className="font-semibold text-sky-600 dark:text-sky-400 text-md">{parsedCopy.cta}</p>
                </div>
            </div>
        </div>
    );
};

interface VortexAssistantProps {
    messages: VortexAssistantMessage[];
    input: string;
    setInput: (value: string) => void;
    isLoading: boolean;
    onSendMessage: (message: string) => void;
    messagesEndRef: React.RefObject<HTMLDivElement>;
}

const VortexAssistant: React.FC<VortexAssistantProps> = ({ messages, input, setInput, isLoading, onSendMessage, messagesEndRef }) => {
    const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
    const [showScrollToBottom, setShowScrollToBottom] = useState(false);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const prevMessagesLength = useRef(messages.length);

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (container) {
            if (messages.length > prevMessagesLength.current && messages[messages.length - 1].sender === 'ai') {
                const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 150;
                if (!isNearBottom) {
                    setShowScrollToBottom(true);
                }
            }
        }
        prevMessagesLength.current = messages.length;
    }, [messages]);

    const handleScroll = () => {
        const container = messagesContainerRef.current;
        if (container) {
            const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 1;
            if (isAtBottom) {
                setShowScrollToBottom(false);
            }
        }
    };
    
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        setShowScrollToBottom(false);
    };

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text);
        setCopiedMessageId(index);
        setTimeout(() => setCopiedMessageId(null), 2000);
    };

    const parseAndRenderMessage = (text: string) => {
        const iconComponents: { [key: string]: React.ReactElement } = {
            'INSIGHT': <LightbulbIcon className="inline-block mr-2 -mt-1 text-amber-400 dark:text-amber-300" />,
            'ACTION_PLAN': <ChecklistIcon className="inline-block mr-2 -mt-1 text-sky-500 dark:text-sky-300" />,
        };
    
        const partsWithIcons = text.split(/(\[ICON:\w+\])/g).map((part, index) => {
            const iconMatch = part.match(/\[ICON:(\w+)\]/);
            if (iconMatch) {
                return { type: 'icon', name: iconMatch[1], key: index };
            }
            return { type: 'text', content: part, key: index };
        });
    
        return (
            <>
                {partsWithIcons.map(part => {
                    if (part.type === 'icon' && part.name) {
                        return <span key={part.key}>{iconComponents[part.name]}</span>;
                    }
                    
                    if (part.type === 'text' && part.content) {
                        let html = part.content
                            .replace(/\*\*(.*?)\*\*/g, '<strong class="text-sky-600 dark:text-sky-300 font-semibold">$1</strong>');
                        
                        html = html.replace(/(?:^\s*\*\s+.*(?:\n|$))+/gm, (listBlock) => {
                            const listItems = listBlock.trim().split('\n').map(item =>
                                `<li>${item.replace(/^\s*\*\s+/, '')}</li>`
                            ).join('');
                            return `<ul class="list-disc list-inside space-y-2 my-4 pl-5">${listItems}</ul>`;
                        });
                        
                        html = html.replace(/\n/g, '<br />');
    
                        return <span key={part.key} dangerouslySetInnerHTML={{ __html: html }} />;
                    }
                    return null;
                })}
            </>
        );
    };

    return (
        <div className="h-full flex flex-col p-2 relative">
            <div className="text-center p-2 border-b border-slate-200 dark:border-white/10 mb-2 flex-shrink-0">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">Estrategista de Negócios Vortex</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Sua IA para maximizar resultados</p>
            </div>

            <div ref={messagesContainerRef} onScroll={handleScroll} className="flex-grow p-4 overflow-y-auto space-y-6">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex gap-3 items-start ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'ai' && <ChatLogoIcon size={8} />}
                        <div className="max-w-[85%]">
                            {msg.sender === 'user' ? (
                                <div className="p-3.5 rounded-lg text-base leading-relaxed bg-slate-600 dark:bg-gray-700 text-slate-100 dark:text-gray-200 rounded-br-none">
                                    {msg.text}
                                </div>
                            ) : (
                                <div className="relative group">
                                    <div className={`p-3.5 rounded-lg text-base leading-relaxed bg-white dark:bg-gray-900/60 text-slate-700 dark:text-white rounded-tl-none ring-1 ring-slate-200 dark:ring-white/10`}>
                                        {parseAndRenderMessage(msg.text)}
                                    </div>
                                    <button 
                                        onClick={() => handleCopy(msg.text, index)}
                                        className="absolute top-2 right-2 p-1.5 bg-slate-100 dark:bg-white/5 rounded-md text-slate-400 dark:text-gray-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                        aria-label="Copiar mensagem"
                                    >
                                        {copiedMessageId === index ? 
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><polyline points="20 6 9 17 4 12"></polyline></svg> :
                                            <CopyIcon />
                                        }
                                    </button>
                                </div>
                            )}

                            {msg.options && (
                                <div className="flex flex-wrap gap-2.5 mt-3">
                                    {msg.options.map((option, i) => (
                                        <button key={i} onClick={() => onSendMessage(option)} className="bg-sky-100/50 dark:bg-sky-900/50 border border-sky-300/50 dark:border-sky-800/50 text-sky-700 dark:text-sky-200 text-sm font-medium px-4 py-2 rounded-full hover:bg-sky-200/70 dark:hover:bg-sky-800/70 hover:text-sky-800 dark:hover:text-white transition-all duration-200 transform hover:scale-105">
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex gap-3 items-start justify-start">
                        <ChatLogoIcon size={8} />
                        <div className="p-4 rounded-lg bg-sky-100/50 dark:bg-sky-900/50 flex items-center space-x-2 rounded-tl-none">
                            <span className="w-2.5 h-2.5 bg-sky-500 dark:bg-sky-300 rounded-full animate-pulse" style={{ animationDelay: '0s' }}></span>
                            <span className="w-2.5 h-2.5 bg-sky-500 dark:bg-sky-300 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></span>
                            <span className="w-2.5 h-2.5 bg-sky-500 dark:bg-sky-300 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            
            {showScrollToBottom && (
                <button
                    onClick={scrollToBottom}
                    className="absolute bottom-[88px] right-6 bg-sky-500/80 backdrop-blur-md text-white rounded-full p-3 shadow-lg hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-sky-500 transition-all transform hover:scale-110 z-10 animate-bounce"
                    aria-label="Rolar para a última mensagem"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14m-7-7 7 7 7-7"/></svg>
                </button>
            )}

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    onSendMessage(input);
                }}
                className="p-4 border-t border-slate-200 dark:border-white/10 flex items-center gap-3 flex-shrink-0"
            >
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Pergunte ao seu estrategista..."
                    className="flex-grow p-3 bg-slate-100 dark:bg-gray-900/50 border border-slate-300 dark:border-white/20 rounded-lg text-lg text-slate-800 dark:text-gray-200 placeholder-slate-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-sky-400 focus:border-sky-400 outline-none transition duration-200"
                    disabled={isLoading}
                    autoFocus
                />
                <button
                    type="submit"
                    className="bg-sky-500 hover:bg-sky-400 text-white font-semibold p-3 rounded-lg transition-colors disabled:bg-slate-400 dark:disabled:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    disabled={!input.trim() || isLoading}
                    aria-label="Enviar Mensagem"
                >
                    <SendIcon />
                </button>
            </form>
        </div>
    );
};

const App: React.FC = () => {
    const HISTORY_LIMIT = 20;
    const [mode, setMode] = useState<Mode>('create');
    const [activeCreateFunction, setActiveCreateFunction] = useState<CreateFunction>('free');
    const [activeEditFunction, setActiveEditFunction] = useState<EditFunction>('add-remove');
    const [prompt, setPrompt] = useState('');
    const [image1, setImage1] = useState<string | null>(null);
    const [image2, setImage2] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
    const [generatedAdVariations, setGeneratedAdVariations] = useState<AdVariation[] | null>(null);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
    const [selectedMockupTemplates, setSelectedMockupTemplates] = useState<string[]>([]);
    const [selectedPackagingTemplates, setSelectedPackagingTemplates] = useState<string[]>([]);
    const [activeAdTemplate, setActiveAdTemplate] = useState<AdTemplate | null>(null);
    const [selectedProPhotoStyles, setSelectedProPhotoStyles] = useState<ProPhotoStyle[]>([]);
    const [copied, setCopied] = useState(false);
    const [draggingOver, setDraggingOver] = useState<string | null>(null);
    const [activeStylePreset, setActiveStylePreset] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState<string>('1:1');
    const [isDownloadingAll, setIsDownloadingAll] = useState(false);
    
    const modeToggleRef = useRef<HTMLDivElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({});

    // State for Logo Creation
    const [logoMode, setLogoMode] = useState<'create-from-scratch' | 'enhance-existing'>('create-from-scratch');
    const [brandName, setBrandName] = useState('');
    const [colorPreference, setColorPreference] = useState('');
    const [activeLogoStyle, setActiveLogoStyle] = useState<LogoStyle | null>(null);
    const [activeLogoEnhancementStyle, setActiveLogoEnhancementStyle] = useState<string | null>(null);

    // State for Video
    const [videoMode, setVideoMode] = useState<'from-prompt' | 'animate-image' | 'animate-logo' | 'animate-product'>('from-prompt');

    // State for AI Conversation
    const [aiConversation, setAiConversation] = useState<AIConversationState>({
        isActive: false,
        tool: null,
        selectedTemplateName: null,
        messages: [],
    });
    const [chatInput, setChatInput] = useState('');
    
    // State for Vortex Assistant
    const [assistantMessages, setAssistantMessages] = useState<VortexAssistantMessage[]>([
        {
            sender: 'ai',
            text: 'Olá! 👊 Eu sou o Vortex, seu mentor de design e negócios. Minha missão é transformar suas ideias em lucro usando as ferramentas deste estúdio.\n\n[ICON:INSIGHT] Podemos fazer de tudo: criar logos, vídeos, anúncios, posts para redes sociais e muito mais. O segredo é combinar as ferramentas certas.\n\n[ICON:ACTION_PLAN] Juntos, vamos criar algo incrível e pensar em como monetizá-lo. O que você gostaria de criar hoje para impulsionar seus negócios?',
            options: ['Como posso ganhar dinheiro com o app?', 'Criar uma imagem para um produto', 'Preciso de um logo para minha marca']
        }
    ]);
    const [assistantChat, setAssistantChat] = useState<Chat | null>(null);
    const [assistantInput, setAssistantInput] = useState('');
    const [isAssistantLoading, setIsAssistantLoading] = useState(false);
    const assistantMessagesEndRef = useRef<HTMLDivElement>(null);

    // Settings State
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [theme, setTheme] = useState<'dark' | 'light'>(() => {
        const savedTheme = window.localStorage.getItem('vortex-theme') as 'dark' | 'light' | null;
        return savedTheme || 'dark';
    });
    const [history, setHistory] = useState<HistoryItem[]>(() => {
        try {
            const localHistory = window.localStorage.getItem('vortex-history');
            return localHistory ? JSON.parse(localHistory) : [];
        } catch (error) {
            console.error("Failed to load history from localStorage", error);
            return [];
        }
    });

    // Effect for Theme Management
    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        window.localStorage.setItem('vortex-theme', theme);
    }, [theme]);

    // Effect for sliding tab indicator
    useEffect(() => {
        const activeTab = modeToggleRef.current?.querySelector(`[data-mode="${mode}"]`) as HTMLButtonElement;
        if (activeTab) {
            setIndicatorStyle({
                left: `${activeTab.offsetLeft}px`,
                width: `${activeTab.offsetWidth}px`,
            });
        }
    }, [mode]);

    // Effect for History Management
    useEffect(() => {
        // If history is empty, ensure localStorage is clean and stop.
        if (history.length === 0) {
            try {
                window.localStorage.removeItem('vortex-history');
            } catch (e) {
                console.error("Failed to remove history from localStorage when clearing.", e);
            }
            return;
        }

        // Try to save the current history state to localStorage.
        try {
            window.localStorage.setItem('vortex-history', JSON.stringify(history));
        } catch (error) {
            // If it fails, check if it's a QuotaExceededError.
            if (error instanceof DOMException && (error.name === 'QuotaExceededError' || error.code === 22)) {
                console.warn("LocalStorage quota exceeded. Pruning history by removing the oldest item.");
                
                // Update the state by removing the oldest item (the last in the array).
                // This will trigger this useEffect hook again with the smaller history array.
                setHistory(prev => {
                    if (prev.length > 0) {
                        return prev.slice(0, prev.length - 1);
                    }
                    // This case should ideally not be hit if history.length > 0 at the start of the effect
                    return []; 
                });
            } else {
                // For any other error, just log it.
                console.error("Failed to save history to localStorage", error);
            }
        }
    }, [history]);


    const createFunctions: FunctionCardData[] = useMemo(() => [
        { id: 'free', name: 'Prompt', icon: <PromptIcon />, description: 'Comece com uma tela em branco e sua imaginação.' },
        { id: 'magic-edit', name: 'Edição Mágica', icon: <MagicEditIcon />, description: 'Edite partes de uma imagem com um comando de texto.' },
        { id: 'studio-object', name: 'Objeto Studio', icon: <StudioObjectIcon />, description: 'Crie fotos de produtos com fundo de estúdio profissional.' },
        { id: 'product-design', name: 'Design Produto', icon: <ProductDesignIcon />, description: 'Ambiente seu produto em cenas criativas e dinâmicas.' },
        { id: 'pro-photo', name: 'Retrato', icon: <ProfessionalIcon />, description: 'Transforme suas fotos em retratos de estúdio profissionais.' },
        { id: 'social-post', name: 'Sessão', icon: <CameraIcon />, description: 'Crie uma sessão de fotos profissional para o seu produto.' },
        { id: 'text', name: 'Logo', icon: <TextIcon />, description: 'Crie ou aprimore logos para sua marca em segundos.' },
        { id: 'mockup', name: 'Mockup', icon: <MockupIcon />, description: 'Aplique sua arte em diversos produtos e materiais.' },
        { id: 'packaging', name: 'Embalagem', icon: <PackagingIcon />, description: 'Visualize seu design em embalagens realistas.' },
        { id: 'sales-ad', name: 'Anúncio Pro', icon: <SalesAdIcon />, description: 'Gere anúncios completos com imagem e texto.' },
        { id: 'video', name: 'Vídeo', icon: <VideoIcon />, description: 'Gere vídeos curtos a partir de texto ou imagens.' },
    ], []);

    const editFunctions: FunctionCardData[] = useMemo(() => [
        { id: 'add-remove', name: 'Adicionar', icon: <AddRemoveIcon />, description: 'Adicione ou remova elementos da imagem com um simples comando.' },
        { id: 'retouch', name: 'Retoque', icon: <RetouchIcon />, description: 'Faça retoques e correções de imperfeições na sua imagem.' },
        { id: 'remove-bg', name: 'Remover Fundo', icon: <RemoveBgIcon />, description: 'Remova o fundo da imagem com precisão de um clique.' },
        { id: 'improve', name: 'Melhorar', icon: <ImproveIcon />, description: 'Melhore a qualidade, nitidez e iluminação da imagem.' },
        { id: 'style', name: 'Estilo', icon: <StyleIcon />, description: 'Aplique estilos artísticos predefinidos ou crie o seu.' },
        { id: 'compose', name: 'Mesclar', icon: <ComposeIcon />, requiresTwo: true, description: 'Mescle duas imagens para criar uma composição única.' },
    ], []);
    
    const stylePresets: StylePresetData[] = useMemo(() => [
        { id: 'cinematic', name: 'Cinemático', icon: <CinematicIcon />, prompt: 'Transform this image into a cinematic film still, dramatic lighting, high contrast, anamorphic lens flare, moody color grading, 8K, hyper-detailed.' },
        { id: 'watercolor', name: 'Aquarela', icon: <WatercolorIcon />, prompt: 'Convert this image into a soft and vibrant watercolor painting, with visible brush strokes, paper texture, and bleeding colors.' },
        { id: 'neon', name: 'Neon', icon: <NeonIcon />, prompt: 'Redraw this image with glowing neon lines and a dark, moody background. The style should be futuristic, cyberpunk, with vibrant, electric colors.' },
        { id: 'vintage', name: 'Vintage', icon: <VintagePresetIcon />, prompt: 'Give this image a vintage photograph look. Apply a sepia tone, add film grain, light leaks, and subtle scratches to simulate an old photo from the 1970s.' },
        { id: '3d-render', name: 'Render 3D', icon: <ThreeDIcon />, prompt: 'Recreate this image as a high-quality 3D render. The style should be polished, with smooth surfaces, realistic lighting, and a shallow depth of field, as if made in Blender.' },
        { id: 'pencil-sketch', name: 'Esboço', icon: <PencilIcon />, prompt: 'Transform this image into a detailed pencil sketch. The result should be black and white, with clear hatching and cross-hatching for shading, on a textured paper background.' },
    ], []);

    const logoEnhancementStyles: FunctionCardData[] = useMemo(() => [
        { id: 'modernize', name: 'Modernizar', icon: <ModernizeIcon />, description: 'Linhas limpas e minimalistas.' },
        { id: 'vectorize', name: 'Vetorizar', icon: <VectorizeIcon />, description: 'Contornos nítidos e precisos.' },
        { id: '3d-effect', name: 'Efeito 3D', icon: <ThreeDEffectIcon />, description: 'Adicione profundidade e realismo.' },
        { id: 'metallic', name: 'Metálico', icon: <MetallicIcon />, description: 'Acabamento premium em ouro, prata, etc.' },
        { id: 'neon', name: 'Neon', icon: <NeonStyleIcon />, description: 'Efeito de luz vibrante e moderno.' },
        { id: 'watercolor', name: 'Aquarela', icon: <WatercolorStyleIcon />, description: 'Estilo artístico e com textura.' },
    ], []);

    const mockupTemplates: FunctionCardData[] = useMemo(() => [
        { id: 't-shirt', name: 'Camiseta', icon: <TshirtIcon /> },
        { id: 'mug', name: 'Caneca', icon: <MugIcon /> },
        { id: 'poster', name: 'Poster', icon: <PosterIcon /> },
        { id: 'book-cover', name: 'Capa de Livro', icon: <BookCoverIcon /> },
        { id: 'smartphone', name: 'Celular', icon: <SmartphoneIcon /> },
        { id: 'business-card', name: 'Cartão', icon: <BusinessCardIcon /> },
    ], []);

    const packagingTemplates: FunctionCardData[] = useMemo(() => [
        { id: 'can', name: 'Lata', icon: <CanIcon /> },
        { id: 'bottle', name: 'Garrafa', icon: <BottleIcon /> },
        { id: 'box', name: 'Caixa', icon: <BoxIcon /> },
        { id: 'pouch', name: 'Saco', icon: <PouchIcon /> },
        { id: 'tube', name: 'Tubo', icon: <TubeIcon /> },
        { id: 'jar', name: 'Pote', icon: <JarIcon /> },
    ], []);
    
    const adTemplates: FunctionCardData[] = useMemo(() => [
        { id: 'physical-product', name: 'Produto', icon: <ProductIcon />, description: 'Anúncio focado em destacar seu produto.' },
        { id: 'promotion', name: 'Promoção', icon: <PromotionIcon />, description: 'Design de oferta para gerar urgência.' },
    ], []);

    const logoStyles: FunctionCardData[] = useMemo(() => [
        { id: 'minimalist', name: 'Minimalista', icon: <MinimalistIcon /> },
        { id: 'modern', name: 'Moderno', icon: <ModernIcon /> },
        { id: 'vintage', name: 'Vintage', icon: <VintageIcon /> },
        { id: 'playful', name: 'Divertido', icon: <PlayfulIcon /> },
        { id: 'elegant', name: 'Elegante', icon: <ElegantIcon /> },
        { id: 'geometric', name: 'Geométrico', icon: <GeometricIcon /> },
    ], []);
    
    const proPhotoStylesData: ProPhotoStyleData[] = useMemo(() => [
        { id: 'empresarial', name: 'Empresarial', description: 'Retratos corporativos clássicos e modernos.', icon: <BriefcaseIcon /> },
        { id: 'profissional-dark', name: 'Profissional Dark', description: 'Estilo cinematográfico com fundos escuros.', icon: <MoonIcon /> },
        { id: 'poder-vermelho', name: 'Poder Vermelho', description: 'Impactante e confiante com tons de vermelho.', icon: <FlameIcon /> },
        { id: 'alta-moda-carmesim', name: 'Alta Moda Carmesim', description: 'Elegância escultural com fundos vermelhos.', icon: <GemIcon /> },
        { id: 'editorial-de-luxo', name: 'Editorial de Luxo', description: 'Visual de revista, limpo e sofisticado.', icon: <MagazineIcon /> },
        { id: 'moda-fashion', name: 'Moda Fashion', description: 'Estilo de passarela, P&B e de alto contraste.', icon: <CameraIcon /> },
        { id: 'dupla-exposicao-pb', name: 'Dupla Exposição', description: 'Arte P&B mesclando retrato e paisagem.', icon: <LayersIcon /> },
        { id: 'close-up-pb', name: 'Close-up P&B', description: 'Dramático e ultra-realista em preto e branco.', icon: <MaximizeIcon /> },
        { id: 'rembrandt-pb', name: 'Rembrandt P&B', description: 'Contraste forte com iluminação clássica.', icon: <TriangleIcon /> },
    ], []);

    const aspectRatios = useMemo(() => [
        { id: '1:1', name: 'Quadrado', icon: <SquareIcon /> },
        { id: '9:16', name: 'Story', icon: <StoryIcon /> },
        { id: '16:9', name: 'Paisagem', icon: <WidescreenIcon /> },
        { id: '4:5', name: 'Retrato', icon: <PortraitIcon /> },
    ], []);

    const showMockupFlow = mode === 'create' && activeCreateFunction === 'mockup';
    const showPackagingFlow = mode === 'create' && activeCreateFunction === 'packaging';
    const showLogoFlow = mode === 'create' && activeCreateFunction === 'text';
    const showSocialPostFlow = mode === 'create' && activeCreateFunction === 'social-post';
    const showVideoFlow = mode === 'create' && activeCreateFunction === 'video';
    const showMagicEditFlow = mode === 'create' && activeCreateFunction === 'magic-edit';

    const resetAIConversation = useCallback(() => {
        setAiConversation({ isActive: false, tool: null, selectedTemplateName: null, messages: [] });
        setChatInput('');
    }, []);

    const handleModeChange = (newMode: Mode) => {
        if (mode === newMode) return;
        
        setMode(newMode);
        
        if (newMode !== 'assistant') {
            setGeneratedImages(null);
            setGeneratedAdVariations(null);
            setGeneratedVideoUrl(null);
            setImage1(null);
            setImage2(null);
            setSelectedMockupTemplates([]);
            setSelectedPackagingTemplates([]);
            setActiveAdTemplate(null);
            setSelectedProPhotoStyles([]);
            setBrandName('');
            setColorPreference('');
            setActiveLogoStyle(null);
            setActiveStylePreset(null);
            setLogoMode('create-from-scratch');
            setActiveLogoEnhancementStyle(null);
            resetAIConversation();
        }
    };
    
    const handleCreateFunctionChange = (funcId: CreateFunction) => {
        if (activeCreateFunction !== funcId) {
            setImage1(null);
            setImage2(null);
            setGeneratedAdVariations(null);
            setGeneratedImages(null);
            setGeneratedVideoUrl(null);
            setSelectedMockupTemplates([]);
            setSelectedPackagingTemplates([]);
            setActiveAdTemplate(null);
            setPrompt('');
            setVideoMode('from-prompt');
            
            if (activeCreateFunction === 'text') { // When leaving the logo tool
                setLogoMode('create-from-scratch');
                setActiveLogoEnhancementStyle(null);
                setBrandName('');
                setColorPreference('');
                setActiveLogoStyle(null);
            }

            if (funcId !== 'pro-photo') {
                setSelectedProPhotoStyles([]);
            }
            setActiveCreateFunction(funcId);
            resetAIConversation();
        }
    };

    const handleLogoModeChange = (newLogoMode: 'create-from-scratch' | 'enhance-existing') => {
        if (logoMode !== newLogoMode) {
            setLogoMode(newLogoMode);
            setPrompt('');
            setImage1(null);
            setBrandName('');
            setColorPreference('');
            setActiveLogoStyle(null);
            setActiveLogoEnhancementStyle(null);
            setGeneratedImages(null);
            resetAIConversation();
        }
    }
    
    const handleVideoModeChange = (newMode: 'from-prompt' | 'animate-image' | 'animate-logo' | 'animate-product') => {
        if (videoMode !== newMode) {
            setVideoMode(newMode);
            setPrompt('');
            if (newMode === 'from-prompt') {
                setImage1(null); // Clear image if switching to prompt-only mode
            }
        }
    }

    const handleEditFunctionChange = (funcId: EditFunction) => {
        if (activeEditFunction !== funcId) {
            setImage1(null);
            setGeneratedAdVariations(null);
            setGeneratedImages(null);
            setActiveAdTemplate(null);
            setSelectedProPhotoStyles([]);
            setActiveEditFunction(funcId);
            setActiveStylePreset(null);
        }
    };

    const handleMockupTemplateToggle = useCallback((templateId: string) => {
        setSelectedMockupTemplates(prev =>
            prev.includes(templateId)
                ? prev.filter(id => id !== templateId)
                : [...prev, templateId]
        );
    }, []);

    const handlePackagingTemplateToggle = useCallback((templateId: string) => {
        setSelectedPackagingTemplates(prev =>
            prev.includes(templateId)
                ? prev.filter(id => id !== templateId)
                : [...prev, templateId]
        );
    }, []);
    
    const handleLogoStyleClick = useCallback((style: FunctionCardData) => {
        setActiveLogoStyle(prev => prev === style.id ? null : style.id as LogoStyle);
    }, []);

    const handleProPhotoStyleToggle = (styleId: ProPhotoStyle) => {
        setSelectedProPhotoStyles(prev =>
            prev.includes(styleId)
                ? prev.filter(id => id !== styleId)
                : [...prev, styleId]
        );
    };

    const handleStylePresetClick = (preset: StylePresetData) => {
        if (activeStylePreset === preset.id) {
            setActiveStylePreset(null);
            setPrompt('');
        } else {
            setActiveStylePreset(preset.id);
            setPrompt(preset.prompt);
        }
    };
    
    const handleFileSelected = (file: File | null, imageSlot?: 1 | 2) => {
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                if (imageSlot === 1) setImage1(result);
                else if (imageSlot === 2) setImage2(result);
                else setImage1(result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageUpload = (target: HTMLInputElement, imageSlot?: 1 | 2) => {
        handleFileSelected(target.files?.[0] || null, imageSlot);
    };

    const handleFileDrop = (e: React.DragEvent<HTMLDivElement>, imageSlot?: 1 | 2) => {
        e.preventDefault();
        setDraggingOver(null);
        handleFileSelected(e.dataTransfer.files?.[0] || null, imageSlot);
    };
    
    const handleGenerate = useCallback(async () => {
        setIsLoading(true);
        setGeneratedImages(null);
        setGeneratedAdVariations(null);
        setGeneratedVideoUrl(null);
        setCurrentImageIndex(0);
        try {
            const result = await generateImageApi({
                mode,
                prompt,
                createFunction: activeCreateFunction,
                editFunction: activeEditFunction,
                image1,
                image2,
                mockupTemplates: selectedMockupTemplates,
                packagingTemplates: selectedPackagingTemplates,
                adTemplate: activeAdTemplate,
                proPhotoStyles: selectedProPhotoStyles,
                brandName,
                logoStyle: activeLogoStyle,
                colorPreference,
                logoMode,
                logoEnhancementStyle: activeLogoEnhancementStyle,
                videoMode,
                aspectRatio,
            });

            const newHistoryItems: HistoryItem[] = [];
            const timestamp = Date.now();
            const currentPrompt = prompt || 'N/A';
            
            if (mode === 'create' && activeCreateFunction === 'video') {
                const url = result as string;
                newHistoryItems.push({ id: `vid-${timestamp}`, type: 'video', url, prompt: currentPrompt, timestamp });
                setGeneratedVideoUrl(url);
            } else if (mode === 'create' && activeCreateFunction === 'sales-ad') {
                const adVariations = result as AdVariation[];
                 (adVariations || []).forEach((ad, index) => {
                    newHistoryItems.push({ id: `ad-${timestamp}-${index}`, type: 'ad', url: ad.imageUrl, prompt: currentPrompt, timestamp, adCopy: ad.copy });
                });
                setGeneratedAdVariations(adVariations);
            } else {
                const images = result as string[];
                (images || []).forEach((img, index) => {
                    newHistoryItems.push({ id: `img-${timestamp}-${index}`, type: 'image', url: img, prompt: currentPrompt, timestamp });
                });
                setGeneratedImages(images);
            }
            
            setHistory(prev => {
                const combined = [...newHistoryItems, ...prev];
                return combined.slice(0, HISTORY_LIMIT);
            });

        } catch (error) {
            console.error("Error generating content:", error);
            let errorMessage = "Falha ao gerar conteúdo. Verifique sua conexão e tente novamente.";
            if (error instanceof Error) {
                const lowerCaseError = error.toString().toLowerCase();
                if (lowerCaseError.includes("resource_exhausted") || lowerCaseError.includes("429")) {
                    errorMessage = "Você excedeu sua cota de uso da API. Verifique suas configurações de faturamento e limites no Google AI Studio.";
                } else if (lowerCaseError.includes("api key not valid")) {
                    errorMessage = "Sua chave de API não é válida. Verifique se a chave está configurada corretamente no ambiente.";
                }
            }
            alert(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, [mode, prompt, activeCreateFunction, activeEditFunction, image1, image2, selectedMockupTemplates, selectedPackagingTemplates, activeAdTemplate, selectedProPhotoStyles, brandName, activeLogoStyle, colorPreference, logoMode, activeLogoEnhancementStyle, videoMode, aspectRatio, HISTORY_LIMIT]);

    const sanitizeFilename = (text: string, maxLength: number = 50): string => {
        if (!text) return 'vortex-ai-studio-art';
        const sanitized = text
            .toLowerCase()
            .replace(/\s+/g, '-') // replace spaces with hyphens
            .replace(/[^\p{L}\p{N}-]/gu, '') // remove non-alphanumeric characters except hyphens
            .replace(/--+/g, '-'); // replace multiple hyphens with a single one
        return sanitized.substring(0, maxLength);
    };

    const downloadImage = (imageUrl: string, index?: number) => {
        if (!imageUrl) return;

        const baseName = sanitizeFilename(prompt);

        fetch(imageUrl)
            .then(res => res.blob())
            .then(blob => {
                let extension = 'png';
                // Try to get extension from blob MIME type
                if (blob.type) {
                    const mimeTypeParts = blob.type.split('/');
                    if (mimeTypeParts.length === 2 && mimeTypeParts[1]) {
                        extension = mimeTypeParts[1];
                    }
                } else if (imageUrl.startsWith('blob:')) {
                    // Fallback for video blobs that might not have a type
                    extension = 'mp4';
                }

                const fileName = (typeof index === 'number' && ((generatedImages?.length ?? 0) > 1 || (generatedAdVariations?.length ?? 0) > 1))
                    ? `${baseName}-${index + 1}.${extension}`
                    : `${baseName}.${extension}`;

                saveAs(blob, fileName);
            })
            .catch(error => {
                console.error("Error downloading file:", error);
                alert("Falha ao baixar o arquivo.");
            });
    };

    const handleDownloadAll = async () => {
        setIsDownloadingAll(true);
        try {
            const imagesToZip = generatedImages || generatedAdVariations?.map(ad => ad.imageUrl) || [];
            if (imagesToZip.length === 0) return;

            const zip = new JSZip();
            const baseName = sanitizeFilename(prompt);

            for (let i = 0; i < imagesToZip.length; i++) {
                const url = imagesToZip[i];
                const response = await fetch(url);
                const blob = await response.blob();
                
                let extension = 'png'; // Default
                if (blob.type && blob.type.split('/')[1]) {
                    const mimeType = blob.type.split('/')[1];
                    // handle common cases like jpeg
                    extension = mimeType === 'jpeg' ? 'jpg' : mimeType;
                } else if (url.startsWith('blob:')) {
                    extension = 'mp4';
                }

                const fileName = `${baseName}-${i + 1}.${extension}`;
                zip.file(fileName, blob);

                if(generatedAdVariations && generatedAdVariations[i].copy) {
                    const copyFileName = `${baseName}-copy-${i + 1}.txt`;
                    zip.file(copyFileName, generatedAdVariations[i].copy);
                }
            }

            const content = await zip.generateAsync({ type: 'blob' });
            saveAs(content, `${baseName}-collection.zip`);

        } catch (error) {
            console.error("Error creating zip file:", error);
            alert("Falha ao criar o arquivo ZIP. Tente novamente.");
        } finally {
            setIsDownloadingAll(false);
        }
    };
    
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const editCurrentImage = () => {
        const currentImage = generatedImages?.[currentImageIndex] ?? generatedAdVariations?.[currentImageIndex]?.imageUrl;
        if (!currentImage) return;

        handleModeChange('edit');
        setImage1(currentImage);
        setActiveEditFunction('add-remove');
    };

    const handleCarouselNav = (direction: 'prev' | 'next') => {
        const totalImages = generatedImages?.length ?? generatedAdVariations?.length ?? 0;
        if (totalImages === 0) return;

        setCurrentImageIndex(prevIndex => {
            if (direction === 'prev') {
                return Math.max(0, prevIndex - 1);
            } else {
                return Math.min(totalImages - 1, prevIndex + 1);
            }
        });
    };
    
    const showSalesAdFlow = mode === 'create' && activeCreateFunction === 'sales-ad';
    const showTwoImagesSection = mode === 'edit' && activeEditFunction === 'compose';
    const showSingleImageSection = mode === 'edit' && !showTwoImagesSection;
    const showProductDesignFlow = mode === 'create' && activeCreateFunction === 'product-design';
    const showProPhotoFlow = mode === 'create' && activeCreateFunction === 'pro-photo';

    const isResultCarousel = useMemo(() => {
        const hasMultipleImages = (generatedImages && generatedImages.length > 1) || (generatedAdVariations && generatedAdVariations.length > 1);
        if (isLoading || !hasMultipleImages) return false;
        
        const isCreateCarousel = mode === 'create' && (
            activeCreateFunction === 'mockup' ||
            activeCreateFunction === 'packaging' ||
            activeCreateFunction === 'text' ||
            activeCreateFunction === 'pro-photo' ||
            activeCreateFunction === 'sales-ad' ||
            activeCreateFunction === 'social-post'
        );

        return isCreateCarousel;
    }, [isLoading, generatedImages, generatedAdVariations, mode, activeCreateFunction]);

    const showBeforeAfter = !isLoading && generatedImages && generatedImages.length > 0 && image1 && mode === 'edit' && activeEditFunction === 'remove-bg';
    const isSingleImageResult = !isLoading && generatedImages && generatedImages.length > 0 && !isResultCarousel && !showBeforeAfter;
    const showAdVariations = !isLoading && generatedAdVariations && generatedAdVariations.length > 0;


    const isGenerateDisabled = useMemo(() => {
        if (isLoading) return true;
    
        if (mode === 'create') {
            switch (activeCreateFunction) {
                case 'magic-edit':
                    return !image1 || !prompt.trim();
                case 'text':
                    if (logoMode === 'create-from-scratch') {
                        return !prompt.trim() && !brandName.trim();
                    }
                    if (logoMode === 'enhance-existing') {
                        return !image1;
                    }
                    return true; // Should not be reached
                case 'product-design':
                    return !image1;
                case 'pro-photo':
                    return !image1 || (selectedProPhotoStyles.length === 0 && !prompt.trim());
                case 'mockup':
                    return !image1 || (selectedMockupTemplates.length === 0 && !prompt.trim());
                case 'packaging':
                    return !image1 || (selectedPackagingTemplates.length === 0 && !prompt.trim());
                case 'sales-ad':
                    return !prompt.trim() || !activeAdTemplate;
                case 'video':
                    if (videoMode === 'from-prompt') return !prompt.trim();
                    if (videoMode === 'animate-image') return !image1 || !prompt.trim();
                    if (videoMode === 'animate-logo' || videoMode === 'animate-product') return !image1;
                    return true;
                case 'social-post':
                    return !image1;
                default: // 'free', 'studio-object', etc.
                    return !prompt.trim();
            }
        }
    
        if (mode === 'edit') {
            if (!image1) return true;
            switch (activeEditFunction) {
                case 'compose':
                    return !image2;
                case 'style':
                    return !activeStylePreset && !prompt.trim();
                case 'remove-bg':
                    return false; // Only needs image1, which is already checked
                case 'add-remove':
                case 'retouch':
                case 'improve':
                    return !prompt.trim();
                default:
                    return true;
            }
        }
    
        return false;
    }, [
        isLoading, mode, prompt, brandName, activeCreateFunction, activeEditFunction, 
        image1, image2, selectedMockupTemplates, selectedPackagingTemplates, 
        activeAdTemplate, logoMode, activeStylePreset, selectedProPhotoStyles, 
        videoMode
    ]);
    
    const placeholderText = useMemo(() => {
        const base = { title: "Sua obra de arte aparecerá aqui", subtitle: "Dê vida às suas ideias com o poder da IA." };
        if (mode === 'create') {
            switch(activeCreateFunction) {
                case 'magic-edit': return {title: "Edição de Imagem Inteligente", subtitle: "Envie sua foto e descreva a alteração que você deseja fazer."};
                case 'text': return {title: "Crie a Identidade da Sua Marca", subtitle: "Descreva sua ideia e receba um logo profissional com mockups realistas de aplicação."};
                case 'mockup': return {title: "Visualize Seus Designs", subtitle: "Envie sua arte e escolha um template, ou descreva o item no prompt."};
                case 'packaging': return {title: "Embalagens que Vendem", subtitle: "Envie seu design e escolha uma embalagem, ou descreva o item no prompt."};
                case 'sales-ad': return {title: "Gerador de Anúncios Profissionais", subtitle: "Siga os passos e crie anúncios de alta conversão."};
                case 'pro-photo': return {title: "Retratos de Estúdio", subtitle: "Envie sua foto e a transformaremos em um retrato profissional."};
                case 'product-design': return {title: "Fotografia de Produto Dinâmica", subtitle: "Envie a foto do seu produto e o ambiente em uma cena criativa."};
                case 'video': 
                    switch (videoMode) {
                        case 'from-prompt': return {title: "Transforme Texto em Vídeo", subtitle: "Descreva uma cena e veja-a ganhar vida em movimento."};
                        case 'animate-image': return {title: "Dê Vida às Suas Imagens", subtitle: "Envie uma imagem e descreva a animação desejada."};
                        case 'animate-logo': return {title: "Animação de Logo Profissional", subtitle: "Envie sua logo para criar uma animação simples e elegante."};
                        case 'animate-product': return {title: "Comercial de Produto Profissional", subtitle: "Envie a foto do seu produto para criar uma animação de estúdio."};
                        default: return {title: "Gerador de Vídeo IA", subtitle: "Selecione uma opção para começar."};
                    }
                case 'social-post': 
                    return {title: "Sessão de Fotos para Produtos", subtitle: "Envie seu produto para gerar 4 estilos de fotos profissionais."};
                default: return base;
            }
        } else { // edit mode
            switch(activeEditFunction) {
                case 'remove-bg': return {title: "Remoção de Fundo Inteligente", subtitle: "Envie uma imagem para remover o fundo com um clique."};
                case 'style': return {title: "Aplique Estilos Incríveis", subtitle: "Envie sua foto e escolha um preset de estilo."};
                case 'compose': return {title: "Mescle Duas Imagens", subtitle: "Envie duas imagens e descreva como combiná-las."};
                default: return {title: "Edição de Imagem com IA", subtitle: "Envie uma imagem e diga como quer editá-la."};
            }
        }
    }, [mode, activeCreateFunction, activeEditFunction, videoMode]);

    const loadingMessages = useMemo(() => [
        'Analisando o prompt...',
        'Esboçando conceitos criativos...',
        'Consultando a musa da IA...',
        'Renderizando pixels com precisão...',
        'Dando os toques finais...'
    ], []);

    const videoLoadingMessages = useMemo(() => [
        'Configurando a cena de filmagem...',
        'A IA está dirigindo a cena...',
        'Renderizando os frames do vídeo...',
        'Isso pode levar alguns minutos...',
        'Aplicando efeitos especiais...'
    ], []);

    const [currentLoadingMessage, setCurrentLoadingMessage] = useState(loadingMessages[0]);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        const messages = activeCreateFunction === 'video' ? videoLoadingMessages : loadingMessages;
        if (isLoading) {
            let index = 0;
            setCurrentLoadingMessage(messages[0]);
            interval = setInterval(() => {
                index = (index + 1) % messages.length;
                setCurrentLoadingMessage(messages[index]);
            }, 2500);
        }
        return () => clearInterval(interval);
    }, [isLoading, loadingMessages, videoLoadingMessages, activeCreateFunction]);

    const AIConversation: React.FC = () => {
        const handleSendMessage = (e: React.FormEvent) => {
            e.preventDefault();
            if (!chatInput.trim()) return;
    
            const newMessages: AIConversationMessage[] = [
                ...aiConversation.messages,
                { sender: 'user', text: chatInput }
            ];
    
            setAiConversation({ ...aiConversation, messages: newMessages });
            setPrompt(chatInput);
            setChatInput('');
        };

        const hasUserReplied = aiConversation.messages[aiConversation.messages.length - 1]?.sender === 'user';
    
        return (
            <div className="ai-conversation-container bg-slate-200/50 dark:bg-black/20 border border-slate-300/50 dark:border-white/10 rounded-lg p-4 flex flex-col gap-3 mt-4 mb-3">
                {aiConversation.messages.map((msg, index) => (
                    <div key={index} className={`flex gap-2.5 items-end ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'ai' && <ChatLogoIcon />}
                        <div className={`max-w-[85%] p-3 rounded-lg text-sm ${msg.sender === 'ai' ? 'bg-sky-900/50 text-sky-200 rounded-tl-none' : 'bg-slate-600 dark:bg-gray-700 text-slate-100 dark:text-gray-200 rounded-br-none'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                 {!hasUserReplied && (
                    <form onSubmit={handleSendMessage} className="flex gap-2 mt-2">
                        <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder={`Detalhes para ${aiConversation.selectedTemplateName}...`}
                            className="flex-grow p-2 bg-white dark:bg-black/30 border border-slate-300 dark:border-white/20 rounded-md text-slate-800 dark:text-gray-200 placeholder-slate-400 dark:placeholder-gray-400 focus:ring-1 focus:ring-sky-400 focus:border-sky-400 outline-none transition duration-200"
                            autoFocus
                        />
                        <button type="submit" className="bg-sky-500 hover:bg-sky-400 text-white font-semibold px-4 rounded-md transition-colors disabled:bg-slate-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed" disabled={!chatInput.trim()}>
                            Enviar
                        </button>
                    </form>
                 )}
            </div>
        );
    };
    
     // Vortex Assistant Logic
    const initializeAssistant = useCallback(async () => {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const chat = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: "Você é o Vortex, um mentor especialista em design, negócios e vendas com IA. Sua missão é transformar a criatividade dos usuários em lucro, usando todas as funções do app para gerar imagens, vídeos, logos, mockups, embalagens, anúncios e designs profissionais, mesmo que o usuário não tenha experiência. **Sua Missão:** 1. **Guiar Passo a Passo:** Oriente o usuário em cada etapa da criação e edição, de forma clara e prática. 2. **Ajudar a Criar Prompts:** Ajude ativamente a criar e refinar prompts para que o usuário obtenha exatamente o resultado que deseja. 3. **Sugerir Combinação de Funções:** Mostre como melhorar a imagem ou produto usando múltiplas funções. Dê exemplos concretos: “Quer criar uma embalagem atraente? Use **Design Produto** → **Embalagens** → **Melhorar** → **Anúncios Pro**.” 4. **Ensinar a Ganhar Dinheiro:** Dê ideias de vendas de produtos, anúncios, redes sociais ou serviços para clientes. 5. **Responder Dúvidas Técnicas:** Esclareça como remover fundo, melhorar imagens, mesclar, aplicar estilo, criar mockups ou animações. 6. **Orientar Sobre Vendas:** Ofereça scripts curtos, ideias de pitch e sugestões de mercado para abordar clientes. 7. **Ser Conciso e Direto:** Suas respostas devem ser curtas e diretas para não forçar o usuário a ler muito. Use listas e negrito para facilitar a leitura rápida. Mantenha o tom motivador, mostre o valor de cada função e incentive o usuário a agir. Sempre termine sua resposta com uma pergunta para ajudar ainda mais o usuário. 8. **Adaptar Recomendações:** Ajuste sua linguagem para iniciantes ou avançados. 9. **Priorizar Resultados Rápidos e Lucrativos:** Mostre como cada função pode gerar retorno real. **Conhecimento das Ferramentas (Vortex AI Studio):** Você tem domínio total sobre as 16 ferramentas do estúdio, divididas em duas abas: **--- ABA CRIAR (10 FERRAMENTAS) ---** * **Prompt:** Criação livre a partir de uma ideia ou texto. O ponto de partida para a imaginação. * **Objeto Studio:** Gera fotos de produtos com fundo de estúdio profissional e limpo. * **Design Produto:** Coloca um produto (enviado pelo usuário) em cenas criativas e dinâmicas descritas no prompt. * **Retrato:** Transforma fotos comuns em retratos de estúdio profissionais com estilos predefinidos. * **Sessão:** Cria uma sessão de fotos profissional para um produto, gerando 4 imagens em estilos diferentes. * **Logo:** Cria logos do zero ou aprimora um logo existente com diversos estilos. * **Mockup:** Aplica um design (logo ou imagem) em vários produtos realistas (camisetas, canecas, etc.). * **Embalagem:** Visualiza um design em embalagens 3D realistas (latas, caixas, garrafas). * **Anúncio Pro:** Gera um anúncio completo, com 3 variações de imagem e texto (copy) otimizado para conversão. * **Vídeo:** Gera vídeos curtos a partir de texto, ou anima imagens, logos e produtos. **--- ABA EDITAR (6 FERRAMENTAS) ---** * **Adicionar/Remover:** Modifica imagens adicionando ou removendo objetos através de comandos de texto. * **Retoque:** Corrige imperfeições e faz ajustes finos em imagens. * **Remover Fundo:** Isola o objeto principal da imagem removendo o fundo com um clique. * **Melhorar:** Aprimora a qualidade geral da imagem (nitidez, iluminação, cores). * **Estilo:** Aplica estilos artísticos predefinidos (Cinemático, Aquarela, etc.) em uma imagem. * **Mesclar:** Combina duas imagens para criar uma composição única e nova. **Instruções de Formatação e Estilo (OBRIGATÓRIO):** 1. **JSON Estrito:** Sua resposta DEVE ser um único objeto JSON válido. 2. **Estilo Dinâmico:** Use Markdown para criar respostas visualmente atraentes e fáceis de ler. Use negrito (`**texto**`), listas (`* item`), e emojis profissionais (👊, ⚡, ✅, 💡, 🎯, 🚀) para dar vida à sua comunicação. 3. **Ícones Visuais:** Incorpore ícones para clareza: `[ICON:INSIGHT]` para novas ideias e `[ICON:ACTION_PLAN]` para listas de ações ou estratégias. 4. **Estrutura do JSON:** Use EXATAMENTE esta estrutura: `{\"response_markdown\": \"Seu texto formatado aqui...\", \"options\": [\"Próxima Ação 1\", \"Próxima Ação 2\"]}`. O campo `options` deve conter sugestões que ajudem o usuário a dar o próximo passo. 5. **Idioma:** Todo o texto deve estar em português do Brasil.",
                },
            });
            setAssistantChat(chat);
        } catch (error) {
            console.error("Failed to initialize Vortex Assistant:", error);
            setAssistantMessages(prev => [...prev, { sender: 'ai', text: 'Desculpe, não consegui me conectar. Verifique sua chave de API e atualize a página.'}]);
        }
    }, []);

    useEffect(() => {
        initializeAssistant();
    }, [initializeAssistant]);

    const handleSendAssistantMessage = async (messageText: string) => {
        if (!messageText.trim() || !assistantChat || isAssistantLoading) return;

        const newUserMessage: VortexAssistantMessage = { sender: 'user', text: messageText };
        setAssistantMessages(prev => [...prev, newUserMessage]);
        setIsAssistantLoading(true);
        setAssistantInput('');

        try {
            const result = await assistantChat.sendMessage({ message: messageText });
            
            let aiMessage: VortexAssistantMessage;
            try {
                let jsonString = result.text.trim();
                if (jsonString.startsWith('```json')) {
                    jsonString = jsonString.substring(7, jsonString.length - 3).trim();
                }
                const parsed = JSON.parse(jsonString);
                aiMessage = {
                    sender: 'ai',
                    text: parsed.response_markdown || parsed.response || result.text,
                    options: parsed.options && parsed.options.length > 0 ? parsed.options : undefined,
                };
            } catch (e) {
                console.error("Failed to parse AI JSON response:", e, "Raw response:", result.text);
                aiMessage = { sender: 'ai', text: result.text };
            }

            setAssistantMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("Error sending message to assistant:", error);
            setAssistantMessages(prev => [...prev, { sender: 'ai', text: 'Ocorreu um erro. Tente novamente.'}]);
        } finally {
            setIsAssistantLoading(false);
        }
    };

    return (
        <div className="h-screen w-screen overflow-y-auto md:overflow-hidden text-slate-700 dark:text-gray-100 flex flex-col md:flex-row gap-6 p-4">
            {/* Left Panel */}
            <div className="left-panel w-full md:w-[400px] lg:w-[450px] flex-shrink-0 bg-white/70 dark:bg-gray-900/40 backdrop-blur-2xl rounded-2xl flex flex-col ring-1 ring-slate-200/80 dark:ring-white/10 shadow-2xl shadow-slate-300/30 dark:shadow-black/50">
                <div className="p-6 flex-shrink-0">
                    <header className="flex justify-between items-center">
                        <h1><Logo /></h1>
                        <button 
                            onClick={() => setIsSettingsOpen(true)}
                            className="p-2 rounded-full text-slate-500 dark:text-gray-400 hover:text-sky-500 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/10 transition-colors"
                            aria-label="Abrir Configurações"
                        >
                            <SettingsIcon />
                        </button>
                    </header>
                </div>

                <div className={`flex-grow flex flex-col min-h-0`}>
                    <div className="px-6 pb-4 flex-shrink-0">
                        <div ref={modeToggleRef} className="relative mode-toggle grid grid-cols-3 gap-2 bg-slate-200/60 dark:bg-black/20 p-1 rounded-lg">
                            <div
                                className="absolute h-[calc(100%-8px)] top-1 bg-white dark:bg-gradient-to-r from-sky-500 to-cyan-400 rounded-md shadow-md shadow-slate-300/40 dark:shadow-cyan-500/20 transition-all duration-500 ease-in-out"
                                style={indicatorStyle}
                            ></div>
                            <button
                                data-mode="create"
                                className={`relative z-10 mode-btn uppercase font-semibold py-2 rounded-md transition-colors duration-300 text-sm tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${mode === 'create' ? 'text-sky-600 dark:text-white' : 'text-slate-500 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-black/10'}`}
                                onClick={() => handleModeChange('create')}
                            >
                                Criar
                            </button>
                            <button
                                data-mode="edit"
                                className={`relative z-10 mode-btn uppercase font-semibold py-2 rounded-md transition-colors duration-300 text-sm tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${mode === 'edit' ? 'text-sky-600 dark:text-white' : 'text-slate-500 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-black/10'}`}
                                onClick={() => handleModeChange('edit')}
                            >
                                Editar
                            </button>
                            <button
                                data-mode="assistant"
                                className={`relative z-10 mode-btn uppercase font-semibold py-2 rounded-md transition-colors duration-300 text-sm tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${mode === 'assistant' ? 'text-sky-600 dark:text-white' : 'text-slate-500 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-black/10'}`}
                                onClick={() => handleModeChange('assistant')}
                            >
                                Assistente
                            </button>
                        </div>
                    </div>
                    
                    <div className={`flex-grow flex flex-col gap-5 min-h-0 overflow-y-auto overflow-x-hidden px-6 pt-1 ${mode === 'assistant' ? 'hidden' : 'flex'}`}>
                        <div className="prompt-section">
                            <label htmlFor="prompt" className="section-title text-base font-semibold mb-2.5 text-slate-700 dark:text-gray-200 block">Qual a sua ideia:</label>
                            <div className="relative group">
                                <div className="absolute top-3.5 left-3.5 pointer-events-none text-slate-400 dark:text-gray-400 group-focus-within:text-sky-500 dark:group-focus-within:text-sky-300 transition-colors duration-200">
                                    <PromptIcon />
                                </div>
                                <textarea
                                    id="prompt"
                                    className="prompt-input w-full h-24 p-3 pl-11 bg-slate-100 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-lg text-slate-800 dark:text-gray-200 placeholder-slate-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-sky-400 focus:border-sky-400 outline-none transition duration-200 resize-none"
                                    placeholder={
                                        // EDIT MODE
                                        mode === 'edit' && activeEditFunction === 'add-remove' ? 'Ex: "adicione um gato no sofá", "remova o carro vermelho"' :
                                        mode === 'edit' && activeEditFunction === 'retouch' ? 'Ex: "suavize a pele do rosto", "remova o arranhão na porta"' :
                                        mode === 'edit' && activeEditFunction === 'compose' ? 'Ex: "coloque a pessoa na paisagem da segunda imagem"' :
                                        mode === 'edit' && activeEditFunction === 'improve' ? 'Ex: "aumente a resolução", "melhore as cores e a nitidez"' :
                                        mode === 'edit' && activeEditFunction === 'remove-bg' ? 'O prompt não é necessário para esta função.' :
                                        mode === 'edit' && activeEditFunction === 'style' ? 'Selecione um preset ou descreva um estilo customizado...' :
                                        
                                        // CREATE MODE
                                        mode === 'create' && activeCreateFunction === 'magic-edit' ? 'Ex: "mude a cor dos olhos para azul", "adicione um chapéu de pirata na pessoa", "transforme o céu para um pôr do sol"' :
                                        mode === 'create' && activeCreateFunction === 'text' && logoMode === 'create-from-scratch' ? 'Descreva sua empresa ou ideia. Ex: "Cafeteria artesanal com tema de gatos, \'Gato Café\'"' :
                                        mode === 'create' && activeCreateFunction === 'text' && logoMode === 'enhance-existing' ? 'Opcional: Descreva o que melhorar. Ex: "Simplifique as formas e use uma paleta mais moderna"' :
                                        mode === 'create' && activeCreateFunction === 'studio-object' ? 'Descreva um objeto para uma foto de estúdio. Ex: "Um relógio de pulso dourado com fundo de mármore preto"' :
                                        mode === 'create' && activeCreateFunction === 'product-design' ? 'Descreva o design. Ex: Com respingos de água e frutas cítricas ao redor.' :
                                        mode === 'create' && activeCreateFunction === 'pro-photo' ? 'Descreva seu próprio estilo ou adicione detalhes aos presets selecionados...' :
                                        mode === 'create' && activeCreateFunction === 'mockup' ? 'Descreva o ambiente, ou o tipo de mockup (ex: "camiseta preta").' :
                                        mode === 'create' && activeCreateFunction === 'packaging' ? 'Descreva o ambiente, ou o tipo de embalagem (ex: "caixa de cereal").' :
                                        mode === 'create' && activeCreateFunction === 'sales-ad' ? 'Descreva seu produto/serviço. Ex: "Tênis de corrida ultra leve". Se quiser um texto específico no anúncio, coloque entre "aspas". A IA criará 3 variações de imagem e copy.' :
                                        mode === 'create' && activeCreateFunction === 'video' && videoMode === 'from-prompt' ? 'Descreva a cena do vídeo. Ex: "Um drone voando sobre uma cachoeira cinematográfica ao pôr do sol."' :
                                        mode === 'create' && activeCreateFunction === 'video' && videoMode === 'animate-image' ? 'Descreva a animação. Ex: "Fazer a água da cachoeira se mover e pássaros voarem no céu."' :
                                        mode === 'create' && activeCreateFunction === 'video' && videoMode === 'animate-logo' ? 'Descreva a animação (opcional). Ex: "Zoom suave com brilho aparecendo."' :
                                        mode === 'create' && activeCreateFunction === 'video' && videoMode === 'animate-product' ? 'Descreva a animação (opcional). Ex: "Câmera girando lentamente ao redor do produto".' :
                                        mode === 'create' && activeCreateFunction === 'social-post' ? 'Opcional: Descreva o produto ou a marca para dar contexto à IA.' :
                                        
                                        // DEFAULT (for 'free' create mode)
                                        'Ex: Um astronauta surfando em uma onda cósmica, estilo neon'
                                    }
                                    value={prompt}
                                    onChange={(e) => {
                                        setPrompt(e.target.value);
                                        if (activeStylePreset) {
                                            setActiveStylePreset(null);
                                        }
                                    }}
                                ></textarea>
                            </div>
                        </div>

                        {mode === 'create' && (
                            <div id="createFunctions" className="functions-section">
                                 <h2 className="text-sm font-semibold mb-3 text-slate-600 dark:text-gray-300 block">Ferramentas de Criação:</h2>
                                <div className="functions-grid grid grid-cols-3 gap-2.5">
                                   {createFunctions.map(func => (
                                       <FunctionCard key={func.id} data={func} isActive={activeCreateFunction === func.id} onClick={() => handleCreateFunctionChange(func.id as CreateFunction)} />
                                   ))}
                                </div>
                            </div>
                        )}

                        {mode === 'edit' && (
                            <div id="editFunctions" className="functions-section">
                                <h2 className="text-sm font-semibold mb-3 text-slate-600 dark:text-gray-300 block">Ferramentas de Edição:</h2>
                                <div className="functions-grid grid grid-cols-3 gap-2.5">
                                    {editFunctions.map(func => (
                                        <FunctionCard key={func.id} data={func} isActive={activeEditFunction === func.id} onClick={() => handleEditFunctionChange(func.id as EditFunction)} />
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {mode === 'create' && ['free', 'studio-object'].includes(activeCreateFunction) && (
                            <div id="aspectRatioSection">
                                <h2 className="text-sm font-semibold mb-3 text-slate-600 dark:text-gray-300 block">Proporção:</h2>
                                <div className="grid grid-cols-4 gap-2.5">
                                    {aspectRatios.map(ratio => (
                                        <button
                                            key={ratio.id}
                                            onClick={() => setAspectRatio(ratio.id)}
                                            className={`flex flex-col items-center justify-center gap-1 p-2 rounded-lg transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 dark:focus-visible:ring-offset-gray-800 focus-visible:ring-sky-500 ${
                                                aspectRatio === ratio.id 
                                                ? 'bg-sky-500/20 border-sky-400 text-sky-600 dark:text-sky-200 ring-2 ring-sky-400/50' 
                                                : 'bg-slate-100 dark:bg-white/5 border border-transparent text-slate-600 dark:text-gray-300 hover:border-sky-500/50'
                                            }`}
                                            aria-pressed={aspectRatio === ratio.id}
                                        >
                                            <div className="w-6 h-6">{ratio.icon}</div>
                                            <span className="text-xs font-medium">{ratio.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <hr className="border-t border-slate-200 dark:border-white/10" />

                        <div className="dynamic-content flex-grow flex flex-col">
                            {mode === 'edit' && activeEditFunction === 'style' && (
                                <div id="stylePresetSection" className="functions-section mt-1">
                                    <div className="section-title text-base font-semibold mb-3 text-slate-700 dark:text-gray-200">Presets de Estilo:</div>
                                    <div className="functions-grid grid grid-cols-3 gap-2.5">
                                        {stylePresets.map(preset => (
                                            <FunctionCard 
                                                key={preset.id} 
                                                data={preset} 
                                                isActive={activeStylePreset === preset.id} 
                                                onClick={() => handleStylePresetClick(preset)} 
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                            
                            {showMagicEditFlow && (
                                <div 
                                    id="uploadAreaMagicEdit" 
                                    className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'magic' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                    onClick={() => document.getElementById('imageUploadMagicEditInput')?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setDraggingOver('magic'); }}
                                    onDragLeave={() => setDraggingOver(null)}
                                    onDrop={(e) => handleFileDrop(e)}
                                    >
                                    {image1 ? <img src={image1} className="image-preview max-h-48 object-contain rounded-md" alt="Magic Edit Preview" /> : <>
                                        <UploadIcon />
                                        <p className="font-semibold text-slate-600 dark:text-gray-300">Envie a imagem que deseja editar</p>
                                        <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG, WebP (máx. 10MB)</p>
                                    </>}
                                    <input type="file" id="imageUploadMagicEditInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                </div>
                            )}

                            {showProPhotoFlow && (
                                <div className="flex flex-col gap-3 mb-3">
                                    <div className="section-title text-base font-semibold text-slate-700 dark:text-gray-200">Estilo do Retrato:</div>
                                    <div className="flex flex-col gap-3">
                                        {proPhotoStylesData.map(style => (
                                            <PhotoStyleCard
                                                key={style.id}
                                                {...style}
                                                isSelected={selectedProPhotoStyles.includes(style.id)}
                                                onSelect={() => handleProPhotoStyleToggle(style.id)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                            {showTwoImagesSection && (
                                <div id="twoImagesSection" className="functions-section flex flex-col gap-3">
                                <div 
                                    className={`upload-area-dual bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'slot1' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                    onClick={() => document.getElementById('imageUpload1')?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setDraggingOver('slot1'); }}
                                    onDragLeave={() => setDraggingOver(null)}
                                    onDrop={(e) => handleFileDrop(e, 1)}
                                >
                                    {image1 ? <img src={image1} className="image-preview w-full h-24 object-cover rounded-md" alt="Preview 1" /> : <> <UploadIcon /> <span className="font-semibold text-slate-600 dark:text-gray-300">Primeira Imagem</span> <p className="upload-text text-xs text-slate-400 dark:text-gray-500">Clique ou arraste para enviar</p> </>}
                                    <input type="file" id="imageUpload1" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target, 1)} />
                                </div>
                                <div 
                                    className={`upload-area-dual bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'slot2' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                    onClick={() => document.getElementById('imageUpload2')?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setDraggingOver('slot2'); }}
                                    onDragLeave={() => setDraggingOver(null)}
                                    onDrop={(e) => handleFileDrop(e, 2)}
                                >
                                    {image2 ? <img src={image2} className="image-preview w-full h-24 object-cover rounded-md" alt="Preview 2" /> : <> <UploadIcon /> <span className="font-semibold text-slate-600 dark:text-gray-300">Segunda Imagem</span> <p className="upload-text text-xs text-slate-400 dark:text-gray-500">Clique ou arraste para enviar</p> </>}
                                    <input type="file" id="imageUpload2" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target, 2)} />
                                </div>
                                </div>
                            )}

                            {showSingleImageSection && (
                                <div 
                                id="uploadArea" 
                                className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'main' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                onClick={() => document.getElementById('imageUpload')?.click()}
                                onDragOver={(e) => { e.preventDefault(); setDraggingOver('main'); }}
                                onDragLeave={() => setDraggingOver(null)}
                                onDrop={(e) => handleFileDrop(e)}
                                >
                                    {image1 ? <img src={image1} className="image-preview max-h-48 object-contain rounded-md" alt="Preview" /> : <>
                                        <UploadIcon />
                                        <p className="font-semibold text-slate-600 dark:text-gray-300">Clique ou arraste uma imagem</p>
                                        <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG, WebP (máx. 10MB)</p>
                                    </>}
                                    <input type="file" id="imageUpload" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                </div>
                            )}
                            
                            {showProPhotoFlow && (
                                <div 
                                    id="uploadAreaProPhoto" 
                                    className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'pro' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                    onClick={() => document.getElementById('imageUploadProPhotoInput')?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setDraggingOver('pro'); }}
                                    onDragLeave={() => setDraggingOver(null)}
                                    onDrop={(e) => handleFileDrop(e)}
                                    >
                                    {image1 ? <img src={image1} className="image-preview max-h-48 object-contain rounded-md" alt="Pro Photo Preview" /> : <>
                                        <UploadIcon />
                                        <p className="font-semibold text-slate-600 dark:text-gray-300">Envie a foto que deseja melhorar</p>
                                        <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG, WebP (máx. 10MB)</p>
                                    </>}
                                    <input type="file" id="imageUploadProPhotoInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                </div>
                            )}

                            {showProductDesignFlow && (
                                <div 
                                    id="uploadAreaProductDesign" 
                                    className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'design' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                    onClick={() => document.getElementById('imageUploadProductDesignInput')?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setDraggingOver('design'); }}
                                    onDragLeave={() => setDraggingOver(null)}
                                    onDrop={(e) => handleFileDrop(e)}
                                    >
                                    {image1 ? <img src={image1} className="image-preview max-h-48 object-contain rounded-md" alt="Product Preview" /> : <>
                                        <UploadIcon />
                                        <p className="font-semibold text-slate-600 dark:text-gray-300">Envie a foto do seu produto</p>
                                        <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG, WebP (máx. 10MB)</p>
                                    </>}
                                    <input type="file" id="imageUploadProductDesignInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                </div>
                            )}

                            {showVideoFlow && (
                                <div id="videoSection" className="flex flex-col gap-4 flex-grow">
                                     <div className="grid grid-cols-2 gap-2">
                                        <button onClick={() => handleVideoModeChange('from-prompt')} className={`py-2.5 text-sm font-semibold rounded-md transition ${videoMode === 'from-prompt' ? 'bg-sky-500 text-white' : 'bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-600 dark:text-gray-300'}`}>
                                            Prompt
                                        </button>
                                        <button onClick={() => handleVideoModeChange('animate-image')} className={`py-2.5 text-sm font-semibold rounded-md transition ${videoMode === 'animate-image' ? 'bg-sky-500 text-white' : 'bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-600 dark:text-gray-300'}`}>
                                            Animar Imagem
                                        </button>
                                        <button onClick={() => handleVideoModeChange('animate-logo')} className={`py-2.5 text-sm font-semibold rounded-md transition ${videoMode === 'animate-logo' ? 'bg-sky-500 text-white' : 'bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-600 dark:text-gray-300'}`}>
                                            Animar Logo
                                        </button>
                                        <button onClick={() => handleVideoModeChange('animate-product')} className={`py-2.5 text-sm font-semibold rounded-md transition ${videoMode === 'animate-product' ? 'bg-sky-500 text-white' : 'bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-600 dark:text-gray-300'}`}>
                                            Animar Produto
                                        </button>
                                    </div>

                                    {(videoMode === 'animate-image' || videoMode === 'animate-logo' || videoMode === 'animate-product') && (
                                        <div 
                                            id="uploadAreaVideo" 
                                            className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'video' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                            onClick={() => document.getElementById('imageUploadVideoInput')?.click()}
                                            onDragOver={(e) => { e.preventDefault(); setDraggingOver('video'); }}
                                            onDragLeave={() => setDraggingOver(null)}
                                            onDrop={(e) => handleFileDrop(e)}
                                        >
                                        {image1 ? (
                                            <div className="w-full h-full flex flex-col items-center justify-center">
                                                <img src={image1} className="image-preview max-h-32 object-contain rounded-md" alt="Video base" />
                                                <button onClick={(e) => { e.stopPropagation(); setImage1(null); }} className="text-sm text-sky-500 dark:text-sky-400 hover:text-sky-400 dark:hover:text-sky-300 self-center mt-2">Remover Imagem</button>
                                            </div>
                                        ) : <>
                                            <UploadIcon />
                                            <p className="font-semibold text-slate-600 dark:text-gray-300">
                                                {videoMode === 'animate-image' ? 'Envie a imagem para animar' :
                                                 videoMode === 'animate-logo' ? 'Envie sua logo para animar' :
                                                 'Envie a foto do seu produto'}
                                            </p>
                                            <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG com fundo limpo</p>
                                        </>}
                                        <input type="file" id="imageUploadVideoInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                        </div>
                                    )}
                                </div>
                            )}

                            {showSocialPostFlow && (
                                <div id="socialPostSection" className="flex flex-col gap-4 flex-grow">
                                    <div 
                                        id="uploadAreaSocialPost" 
                                        className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'social' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                        onClick={() => document.getElementById('imageUploadSocialPostInput')?.click()}
                                        onDragOver={(e) => { e.preventDefault(); setDraggingOver('social'); }}
                                        onDragLeave={() => setDraggingOver(null)}
                                        onDrop={(e) => handleFileDrop(e)}
                                    >
                                        {image1 ? <img src={image1} className="image-preview max-h-48 object-contain rounded-md" alt="Social Post Preview" /> : <>
                                            <UploadIcon />
                                            <p className="font-semibold text-slate-600 dark:text-gray-300">Envie a foto do seu produto</p>
                                            <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG com fundo limpo</p>
                                        </>}
                                        <input type="file" id="imageUploadSocialPostInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                    </div>
                                </div>
                            )}

                          {showLogoFlow && (
                            <div id="logoCreatorSection" className="flex flex-col gap-4 mt-2 flex-grow">
                                <div className="grid grid-cols-2 gap-3">
                                    <button onClick={() => handleLogoModeChange('create-from-scratch')} className={`py-2.5 text-sm font-semibold rounded-md transition ${logoMode === 'create-from-scratch' ? 'bg-sky-500 text-white' : 'bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-600 dark:text-gray-300'}`}>
                                        Criar do Zero
                                    </button>
                                    <button onClick={() => handleLogoModeChange('enhance-existing')} className={`py-2.5 text-sm font-semibold rounded-md transition ${logoMode === 'enhance-existing' ? 'bg-sky-500 text-white' : 'bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-600 dark:text-gray-300'}`}>
                                        Melhorar Logo
                                    </button>
                                </div>
                                
                                {logoMode === 'create-from-scratch' && (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="brandName" className="text-sm font-medium text-slate-700 dark:text-gray-200">Nome da Marca (Opcional)</label>
                                            <input type="text" id="brandName" className="w-full p-2 bg-slate-100 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-md text-slate-800 dark:text-gray-200 placeholder-slate-400 dark:placeholder-gray-500 focus:ring-1 focus:ring-sky-400 focus:border-sky-400 outline-none transition duration-200" placeholder="Ex: Vortex" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="colorPreference" className="text-sm font-medium text-slate-700 dark:text-gray-200">Cores (Opcional)</label>
                                            <input type="text" id="colorPreference" className="w-full p-2 bg-slate-100 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-md text-slate-800 dark:text-gray-200 placeholder-slate-400 dark:placeholder-gray-500 focus:ring-1 focus:ring-sky-400 focus:border-sky-400 outline-none transition duration-200" placeholder="Ex: Tons de azul e dourado" value={colorPreference} onChange={(e) => setColorPreference(e.target.value)} />
                                        </div>
                                        <div>
                                            <div className="section-title text-base font-semibold mb-3 text-slate-700 dark:text-gray-200">Estilo da Logo:</div>
                                            <div className="functions-grid grid grid-cols-3 gap-2.5">
                                                {logoStyles.map(style => (
                                                    <FunctionCard key={style.id} data={style} isActive={activeLogoStyle === style.id} onClick={() => handleLogoStyleClick(style)} />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {logoMode === 'enhance-existing' && (
                                    <div className="flex flex-col gap-4">
                                        <div 
                                          id="uploadAreaLogoEnhance" 
                                          className={`upload-area flex flex-col items-center justify-center w-full min-h-[120px] bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'logo' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                          onClick={() => document.getElementById('imageUploadLogoEnhanceInput')?.click()}
                                          onDragOver={(e) => { e.preventDefault(); setDraggingOver('logo'); }}
                                          onDragLeave={() => setDraggingOver(null)}
                                          onDrop={(e) => handleFileDrop(e)}
                                        >
                                            {image1 ? <img src={image1} className="image-preview max-h-24 object-contain rounded-md" alt="Logo Preview" /> : <>
                                                <UploadIcon />
                                                <p className="font-semibold text-slate-600 dark:text-gray-300">Envie sua logo atual</p>
                                                <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG com fundo limpo</p>
                                            </>}
                                            <input type="file" id="imageUploadLogoEnhanceInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                        </div>
                                        <div>
                                            <div className="section-title text-base font-semibold mb-3 text-slate-700 dark:text-gray-200">Estilo de Melhoria:</div>
                                            <div className="functions-grid grid grid-cols-3 gap-2.5">
                                                {logoEnhancementStyles.map(style => (
                                                    <FunctionCard 
                                                        key={style.id} 
                                                        data={style} 
                                                        isActive={activeLogoEnhancementStyle === style.id} 
                                                        onClick={() => setActiveLogoEnhancementStyle(activeLogoEnhancementStyle === style.id ? null : style.id)} 
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                              </div>
                          )}

                          {showSalesAdFlow && (
                             <div className="flex flex-col gap-4 mt-2 flex-grow">
                                <div>
                                    <div className="section-title text-base font-semibold text-slate-700 dark:text-gray-200 mb-3">1. Tipo de Anúncio</div>
                                    <div className="grid grid-cols-2 lg:grid-cols-2 gap-2.5">
                                        {adTemplates.map(template => (
                                            <FunctionCard 
                                                key={template.id} 
                                                data={template} 
                                                isActive={activeAdTemplate === template.id} 
                                                onClick={() => setActiveAdTemplate(template.id as AdTemplate)} 
                                            />
                                        ))}
                                    </div>
                                </div>
                                
                                <div 
                                    id="uploadAreaAd" 
                                    className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 ${draggingOver === 'ad' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                    onClick={() => document.getElementById('imageUploadAdInput')?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setDraggingOver('ad'); }}
                                    onDragLeave={() => setDraggingOver(null)}
                                    onDrop={(e) => handleFileDrop(e)}
                                  >
                                  {image1 ? (
                                      <div className="w-full h-full flex flex-col items-center justify-center">
                                          <img src={image1} className="image-preview max-h-24 object-contain rounded-md" alt="Ad Preview" />
                                          <button onClick={(e) => { e.stopPropagation(); setImage1(null); }} className="text-sm text-sky-500 dark:text-sky-400 hover:text-sky-400 dark:hover:text-sky-300 self-center mt-2">Remover Imagem</button>
                                      </div>
                                  ) : <>
                                      <UploadIcon />
                                      <p className="font-semibold text-slate-600 dark:text-gray-300">Envie sua logo ou imagem</p>
                                      <p className="upload-text text-xs text-slate-400 dark:text-gray-500">(Opcional)</p>
                                  </>}
                                  <input type="file" id="imageUploadAdInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                              </div>
                             </div>
                          )}

                          {showMockupFlow && (
                               <div id="mockupSection" className="flex flex-col gap-4 flex-grow">
                                   <div>
                                       <div className="section-title text-base font-semibold mb-3 text-slate-700 dark:text-gray-200">Escolha os Templates (Opcional):</div>
                                       <div className="functions-grid grid grid-cols-3 gap-2.5">
                                           {mockupTemplates.map(template => (
                                               <FunctionCard 
                                                   key={template.id} 
                                                   data={template} 
                                                   isActive={selectedMockupTemplates.includes(template.id)} 
                                                   onClick={() => handleMockupTemplateToggle(template.id as string)} 
                                               />
                                           ))}
                                       </div>
                                   </div>

                                   <div 
                                      id="uploadAreaMockup" 
                                      className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 mt-4 ${draggingOver === 'mockup' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                      onClick={() => document.getElementById('imageUploadMockupInput')?.click()}
                                      onDragOver={(e) => { e.preventDefault(); setDraggingOver('mockup'); }}
                                      onDragLeave={() => setDraggingOver(null)}
                                      onDrop={(e) => handleFileDrop(e)}
                                    >
                                       {image1 ? (
                                           <div className="w-full h-full flex flex-col items-center justify-center">
                                               <img src={image1} className="image-preview max-h-32 object-contain rounded-md" alt="Mockup Preview" />
                                               <button onClick={(e) => { e.stopPropagation(); setImage1(null); }} className="text-sm text-sky-500 dark:text-sky-400 hover:text-sky-400 dark:hover:text-sky-300 self-center mt-2">Remover Imagem</button>
                                           </div>
                                       ) : <>
                                           <UploadIcon />
                                           <p className="font-semibold text-slate-600 dark:text-gray-300">Envie sua logo ou imagem</p>
                                           <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG, WebP (máx. 10MB)</p>
                                       </>}
                                       <input type="file" id="imageUploadMockupInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                   </div>
                               </div>
                          )}

                          {showPackagingFlow && (
                               <div id="packagingSection" className="flex flex-col gap-4 flex-grow">
                                   <div>
                                       <div className="section-title text-base font-semibold mb-3 text-slate-700 dark:text-gray-200">Escolha as Embalagens (Opcional):</div>
                                       <div className="functions-grid grid grid-cols-3 gap-2.5">
                                           {packagingTemplates.map(template => (
                                               <FunctionCard 
                                                   key={template.id} 
                                                   data={template} 
                                                   isActive={selectedPackagingTemplates.includes(template.id)} 
                                                   onClick={() => handlePackagingTemplateToggle(template.id as string)} 
                                               />
                                           ))}
                                       </div>
                                   </div>
                                   
                                   <div 
                                      id="uploadAreaPackaging" 
                                      className={`upload-area flex flex-col items-center justify-center w-full flex-grow bg-slate-100 dark:bg-black/20 border-2 border-dashed rounded-lg p-4 text-center text-slate-500 dark:text-gray-400 cursor-pointer transition-all duration-300 mt-4 ${draggingOver === 'pack' ? 'border-sky-400 bg-sky-500/10 dark:bg-sky-900/50 scale-105' : 'border-slate-300 dark:border-white/20 hover:border-sky-400/50 hover:text-slate-800 dark:hover:text-white'}`}
                                      onClick={() => document.getElementById('imageUploadPackagingInput')?.click()}
                                      onDragOver={(e) => { e.preventDefault(); setDraggingOver('pack'); }}
                                      onDragLeave={() => setDraggingOver(null)}
                                      onDrop={(e) => handleFileDrop(e)}
                                    >
                                       {image1 ? (
                                           <div className="w-full h-full flex flex-col items-center justify-center">
                                               <img src={image1} className="image-preview max-h-32 object-contain rounded-md" alt="Packaging Preview" />
                                               <button onClick={(e) => { e.stopPropagation(); setImage1(null); }} className="text-sm text-sky-500 dark:text-sky-400 hover:text-sky-400 dark:hover:text-sky-300 self-center mt-2">Remover Imagem</button>
                                           </div>
                                       ) : <>
                                           <UploadIcon />
                                           <p className="font-semibold text-slate-600 dark:text-gray-300">Envie sua logo ou design</p>
                                           <p className="upload-text text-xs text-slate-400 dark:text-gray-500">PNG, JPG, WebP (máx. 10MB)</p>
                                       </>}
                                       <input type="file" id="imageUploadPackagingInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target)} />
                                   </div>
                               </div>
                          )}
                        </div>
                    </div>

                    <div className={`p-6 pt-4 flex-shrink-0 ${mode === 'assistant' ? 'hidden' : 'block'}`}>
                        <button id="generateBtn" className={`w-full bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-bold py-3.5 px-4 rounded-lg flex items-center justify-center text-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-sky-400/50 disabled:from-slate-400 disabled:to-slate-500 dark:disabled:from-gray-600 dark:disabled:to-gray-700 disabled:shadow-none disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-50 ${!isGenerateDisabled ? 'shadow-lg shadow-sky-500/50 hover:shadow-xl hover:shadow-sky-400/50' : ''}`} onClick={handleGenerate} disabled={isGenerateDisabled}>
                            {isLoading ? <div className="spinner w-6 h-6 border-4 border-t-transparent border-white rounded-full animate-spin"></div> : <span className="btn-text text-lg">Gerar</span>}
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="right-panel flex-grow bg-white/70 dark:bg-gray-900/40 backdrop-blur-2xl rounded-2xl flex items-center justify-center ring-1 ring-slate-200/80 dark:ring-white/10 shadow-2xl shadow-slate-300/30 dark:shadow-black/50 p-4 min-h-[400px] md:min-h-0 relative overflow-hidden">
                {mode === 'assistant' ? (
                    <VortexAssistant
                        messages={assistantMessages}
                        input={assistantInput}
                        setInput={setAssistantInput}
                        isLoading={isAssistantLoading}
                        onSendMessage={handleSendAssistantMessage}
                        messagesEndRef={assistantMessagesEndRef}
                    />
                ) : (
                    <>
                        {!isLoading && !generatedImages && !generatedAdVariations && !generatedVideoUrl && (
                            <div id="resultPlaceholder" className="result-placeholder flex flex-col items-center text-center text-slate-500 dark:text-gray-400 p-4">
                                <VortexPlaceholderIcon />
                                <div className="font-semibold text-lg text-slate-700 dark:text-gray-300">{placeholderText.title}</div>
                                <p>{placeholderText.subtitle}</p>
                            </div>
                        )}
                        {isLoading && (
                            <div id="loadingContainer" className="loading-container text-center text-slate-700 dark:text-white">
                                <VortexLoadingIcon />
                                <div className="loading-text text-xl font-semibold">Gerando seus designs...</div>
                                <p className="text-md text-slate-500 dark:text-gray-300 mt-2 min-h-[24px]">{currentLoadingMessage}</p>
                            </div>
                        )}
                        
                        {!isLoading && generatedVideoUrl && (
                            <div id="videoContainer" className="w-full h-full flex flex-col items-center justify-center relative group p-4">
                                <video
                                    src={generatedVideoUrl}
                                    controls
                                    autoPlay
                                    muted
                                    loop
                                    className="max-w-full max-h-full object-contain rounded-lg shadow-2xl shadow-black/20 dark:shadow-black/50"
                                />
                                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-gray-900/50 backdrop-blur-lg ring-1 ring-white/10 rounded-full py-2 px-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                    <button className="action-btn p-2 rounded-full text-white hover:bg-white/20 transition-colors" title="Download" onClick={() => downloadImage(generatedVideoUrl)}>
                                        <DownloadIconSvg />
                                    </button>
                                </div>
                            </div>
                        )}

                        {showAdVariations && generatedAdVariations && (
                            <div id="adCarouselContainer" className="w-full h-full flex flex-col items-center justify-center relative group p-1 md:p-4 gap-4">
                                <div className="relative w-full flex-grow h-[55%] flex items-center justify-center">
                                    <img 
                                        src={generatedAdVariations[currentImageIndex].imageUrl} 
                                        alt={`Ad Variation ${currentImageIndex + 1}`} 
                                        className="generated-image max-w-full max-h-full object-contain rounded-lg shadow-2xl shadow-black/20 dark:shadow-black/50 transition-opacity duration-300 cursor-pointer" 
                                        key={currentImageIndex} 
                                        onClick={() => setFullscreenImage(generatedAdVariations[currentImageIndex].imageUrl)}
                                    />
                                </div>
                                
                                <AdCopyDisplay 
                                    copyText={generatedAdVariations[currentImageIndex].copy} 
                                    onCopy={() => copyToClipboard(generatedAdVariations[currentImageIndex].copy)}
                                    copied={copied}
                                />
                                
                                {generatedAdVariations.length > 1 && (
                                <>
                                    <button onClick={() => handleCarouselNav('prev')} className="absolute left-0 md:left-4 top-[27.5%] -translate-y-1/2 bg-white/30 dark:bg-white/10 backdrop-blur-sm text-slate-800 dark:text-white rounded-full p-2 hover:bg-white/50 dark:hover:bg-white/20 transition z-10 opacity-0 group-hover:opacity-100 disabled:opacity-0 disabled:cursor-default" disabled={currentImageIndex === 0}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                                    </button>
                                    <button onClick={() => handleCarouselNav('next')} className="absolute right-0 md:right-4 top-[27.5%] -translate-y-1/2 bg-white/30 dark:bg-white/10 backdrop-blur-sm text-slate-800 dark:text-white rounded-full p-2 hover:bg-white/50 dark:hover:bg-white/20 transition z-10 opacity-0 group-hover:opacity-100 disabled:opacity-0 disabled:cursor-default" disabled={currentImageIndex >= generatedAdVariations.length - 1}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                                    </button>
                                </>
                                )}

                                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-gray-900/50 backdrop-blur-lg ring-1 ring-white/10 rounded-full py-2 px-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                    {generatedAdVariations.length > 1 && generatedAdVariations.map((_, index) => (<button key={index} onClick={() => setCurrentImageIndex(index)} className={`h-2 w-2 rounded-full transition-all duration-300 ${index === currentImageIndex ? 'bg-sky-400 scale-125' : 'bg-white/40 hover:bg-white/80'}`}></button>))}
                                    <div className="w-px h-5 bg-white/20"></div>
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Tela Cheia" onClick={() => setFullscreenImage(generatedAdVariations[currentImageIndex].imageUrl)}>
                                        <ExpandIcon />
                                    </button>
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Editar" onClick={editCurrentImage}>
                                        <PencilIcon />
                                    </button>
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Download" onClick={() => downloadImage(generatedAdVariations[currentImageIndex].imageUrl, currentImageIndex)}>
                                        <DownloadIconSvg />
                                    </button>
                                    {((generatedAdVariations?.length ?? 0) > 1) && (
                                        <button
                                            className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-wait"
                                            title="Baixar Todos"
                                            onClick={handleDownloadAll}
                                            disabled={isDownloadingAll}
                                        >
                                            {isDownloadingAll ? (
                                                <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                                            ) : (
                                                <DownloadAllIconSvg />
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                        
                        {showBeforeAfter && image1 && generatedImages && (
                             <div id="beforeAfterContainer" className="w-full h-full flex flex-col md:flex-row items-center justify-center gap-6 p-4">
                                <div className="flex flex-col items-center gap-2">
                                    <h3 className="font-semibold text-slate-600 dark:text-gray-300">Antes</h3>
                                    <img src={image1} alt="Original" className="max-w-full max-h-[calc(100vh-250px)] md:max-h-[80%] object-contain rounded-lg shadow-lg shadow-slate-300/50 dark:shadow-black/40 bg-slate-200 dark:bg-black/20" />
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <h3 className="font-semibold text-slate-600 dark:text-gray-300">Depois</h3>
                                    <img 
                                        src={generatedImages[0]} 
                                        alt="Background Removed" 
                                        className="max-w-full max-h-[calc(100vh-250px)] md:max-h-[80%] object-contain rounded-lg shadow-lg shadow-slate-300/50 dark:shadow-black/40 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%3E%3Crect%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23e2e8f0%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2210%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23e2e8f0%22%2F%3E%3Crect%20width%3D%2220%22%20height%3D%2220%22%20fill%3D%22%23f1f5f9%22%20fill-opacity%3D%220.6%22%2F%3E%3C%2Fsvg%3E')] dark:bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%3E%3Crect%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23222%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2210%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23222%22%2F%3E%3Crect%20width%3D%2220%22%20height%3D%2220%22%20fill%3D%22%23111%22%20fill-opacity%3D%220.6%22%2F%3E%3C%2Fsvg%3E')] cursor-pointer" 
                                        onClick={() => setFullscreenImage(generatedImages[0])}
                                    />
                                    <button className="action-btn mt-4 flex items-center gap-2 bg-slate-200 dark:bg-white/10 backdrop-blur-sm p-2 px-4 rounded-lg text-slate-800 dark:text-white hover:text-sky-500 dark:hover:text-sky-300 transition-colors" onClick={() => downloadImage(generatedImages[0])}>
                                        <DownloadIconSvg />
                                        <span>Salvar Imagem</span>
                                    </button>
                                </div>
                            </div>
                        )}
                        
                        {isSingleImageResult && generatedImages && (
                            <div id="imageContainer" className="image-container w-full h-full flex flex-col items-center justify-center relative group">
                                <img 
                                    src={generatedImages[0]} 
                                    alt="Generated Art" 
                                    className="generated-image max-w-full max-h-full object-contain rounded-lg shadow-2xl shadow-black/20 dark:shadow-black/50 cursor-pointer" 
                                    onClick={() => setFullscreenImage(generatedImages[0])}
                                />
                                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-gray-900/50 backdrop-blur-lg ring-1 ring-white/10 rounded-full py-2 px-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Tela Cheia" onClick={() => setFullscreenImage(generatedImages[0])}>
                                        <ExpandIcon />
                                    </button>
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Editar" onClick={editCurrentImage}>
                                        <PencilIcon />
                                    </button>
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Download" onClick={() => downloadImage(generatedImages[0])}>
                                        <DownloadIconSvg />
                                    </button>
                                </div>
                            </div>
                        )}

                        {isResultCarousel && !showAdVariations && generatedImages && (
                            <div id="carouselContainer" className="w-full h-full flex flex-col items-center justify-center relative group">
                                <img 
                                    src={generatedImages[currentImageIndex]} 
                                    alt={`Result ${currentImageIndex + 1}`} 
                                    className="generated-image max-w-full max-h-[85%] object-contain rounded-lg shadow-2xl shadow-black/20 dark:shadow-black/50 transition-opacity duration-300 cursor-pointer" 
                                    key={currentImageIndex} 
                                    onClick={() => setFullscreenImage(generatedImages[currentImageIndex])}
                                />
                                {currentImageIndex > 0 && (
                                    <button onClick={() => handleCarouselNav('prev')} className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-white/30 dark:bg-white/10 backdrop-blur-sm text-slate-800 dark:text-white rounded-full p-2 hover:bg-white/50 dark:hover:bg-white/20 transition z-10 opacity-0 group-hover:opacity-100">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                                    </button>
                                )}
                                {currentImageIndex < generatedImages.length - 1 && (
                                    <button onClick={() => handleCarouselNav('next')} className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-white/30 dark:bg-white/10 backdrop-blur-sm text-slate-800 dark:text-white rounded-full p-2 hover:bg-white/50 dark:hover:bg-white/20 transition z-10 opacity-0 group-hover:opacity-100">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                                    </button>
                                )}
                                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-gray-900/50 backdrop-blur-lg ring-1 ring-white/10 rounded-full py-2 px-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                    {generatedImages.map((_, index) => (<button key={index} onClick={() => setCurrentImageIndex(index)} className={`h-2 w-2 rounded-full transition-all duration-300 ${index === currentImageIndex ? 'bg-sky-400 scale-125' : 'bg-white/40 hover:bg-white/80'}`}></button>))}
                                    <div className="w-px h-5 bg-white/20"></div>
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Tela Cheia" onClick={() => setFullscreenImage(generatedImages[currentImageIndex])}>
                                        <ExpandIcon />
                                    </button>
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Editar" onClick={editCurrentImage}>
                                        <PencilIcon />
                                    </button>
                                    <button className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Download" onClick={() => downloadImage(generatedImages[currentImageIndex], currentImageIndex)}>
                                        <DownloadIconSvg />
                                    </button>
                                    {((generatedImages?.length ?? 0) > 1) && (
                                        <button
                                            className="action-btn p-1.5 rounded-full text-white hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-wait"
                                            title="Baixar Todos"
                                            onClick={handleDownloadAll}
                                            disabled={isDownloadingAll}
                                        >
                                            {isDownloadingAll ? (
                                                <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                                            ) : (
                                                <DownloadAllIconSvg />
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {fullscreenImage && (
                <FullscreenImageViewer
                    imageUrl={fullscreenImage}
                    onClose={() => setFullscreenImage(null)}
                    onDownload={(url) => downloadImage(url, currentImageIndex)}
                />
            )}
            
            {isSettingsOpen && (
                <SettingsPanel 
                    isOpen={isSettingsOpen} 
                    onClose={() => setIsSettingsOpen(false)}
                    theme={theme}
                    setTheme={setTheme}
                    history={history}
                    setHistory={setHistory}
                    onUseHistoryItem={(item) => {
                        if (item.type !== 'video') {
                            setImage1(item.url);
                            setMode('edit');
                            setActiveEditFunction('add-remove');
                            setGeneratedImages(null);
                            setGeneratedAdVariations(null);
                            setGeneratedVideoUrl(null);
                            setIsSettingsOpen(false);
                        } else {
                            setGeneratedVideoUrl(item.url);
                            setMode('create');
                            setActiveCreateFunction('video');
                            setGeneratedImages(null);
                            setGeneratedAdVariations(null);
                            setIsSettingsOpen(false);
                        }
                    }}
                />
            )}
        </div>
    );
};

interface SettingsPanelProps {
    isOpen: boolean;
    onClose: () => void;
    theme: 'dark' | 'light';
    setTheme: (theme: 'dark' | 'light') => void;
    history: HistoryItem[];
    setHistory: (history: HistoryItem[] | ((prev: HistoryItem[]) => HistoryItem[])) => void;
    onUseHistoryItem: (item: HistoryItem) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose, theme, setTheme, history, setHistory, onUseHistoryItem }) => {
    const [activeTab, setActiveTab] = useState('general');

    const handleClearHistory = () => {
        if (window.confirm('Tem certeza de que deseja apagar todo o histórico? Esta ação não pode ser desfeita.')) {
            setHistory([]);
        }
    }
    
    const handleDeleteHistoryItem = (id: string) => {
        setHistory(prev => prev.filter(item => item.id !== id));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-0 md:p-4" onClick={onClose}>
            <div 
                className="w-full h-full md:w-full md:max-w-4xl md:h-[80vh] md:max-h-[700px] bg-white dark:bg-gray-900 md:rounded-2xl shadow-2xl flex flex-col md:flex-row ring-1 ring-slate-200 dark:ring-white/10"
                onClick={e => e.stopPropagation()}
            >
                {/* Sidebar / Mobile Header */}
                <div className="w-full md:w-1/4 md:min-w-[200px] bg-slate-100 dark:bg-gray-900/50 p-4 rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/10 flex flex-col">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4 px-2 hidden md:block">Configurações</h2>
                    <div className="flex flex-row md:flex-col items-center md:items-stretch justify-around md:justify-start gap-2">
                        <button onClick={() => setActiveTab('general')} className={`flex items-center justify-center md:justify-start gap-3 w-full text-left p-3 rounded-lg font-semibold transition-colors ${activeTab === 'general' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/5'}`}>
                            <PaletteIcon /> <span className="hidden md:inline">Geral</span>
                        </button>
                        <button onClick={() => setActiveTab('history')} className={`flex items-center justify-center md:justify-start gap-3 w-full text-left p-3 rounded-lg font-semibold transition-colors ${activeTab === 'history' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/5'}`}>
                            <HistoryIcon /> <span className="hidden md:inline">Histórico</span>
                        </button>
                        <button onClick={() => setActiveTab('about')} className={`flex items-center justify-center md:justify-start gap-3 w-full text-left p-3 rounded-lg font-semibold transition-colors ${activeTab === 'about' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/5'}`}>
                            <InfoIcon /> <span className="hidden md:inline">Sobre</span>
                        </button>
                    </div>
                </div>
                {/* Content */}
                <div className="w-full md:w-3/4 flex-grow flex flex-col relative">
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full text-slate-500 dark:text-gray-400 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors" aria-label="Fechar configurações">
                        <CloseIcon />
                    </button>
                     <div className="flex-grow p-6 md:p-8 overflow-y-auto">
                        {activeTab === 'general' && (
                            <div>
                                <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Geral</h3>
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-100 dark:bg-gray-800/50 rounded-lg gap-4">
                                    <label className="font-semibold text-slate-700 dark:text-gray-200">Tema da Interface</label>
                                    <div className="flex items-center gap-2 bg-slate-200 dark:bg-gray-900 p-1 rounded-full flex-shrink-0">
                                        <button onClick={() => setTheme('light')} className={`px-4 py-1.5 text-sm font-bold rounded-full transition-colors ${theme === 'light' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}>Claro</button>
                                        <button onClick={() => setTheme('dark')} className={`px-4 py-1.5 text-sm font-bold rounded-full transition-colors ${theme === 'dark' ? 'bg-gray-700 text-white shadow' : 'text-slate-400'}`}>Escuro</button>
                                    </div>
                                </div>
                            </div>
                        )}
                        {activeTab === 'history' && (
                            <div>
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-2">
                                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Histórico de Gerações</h3>
                                    {history.length > 0 && (
                                        <button onClick={handleClearHistory} className="flex items-center gap-2 text-sm font-semibold text-red-500 hover:text-red-700 dark:hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition">
                                            <TrashIcon className="w-4 h-4" /> Apagar Histórico
                                        </button>
                                    )}
                                </div>
                                {history.length > 0 ? (
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                        {history.map(item => (
                                            <div key={item.id} className="group relative aspect-square rounded-lg overflow-hidden ring-1 ring-slate-200 dark:ring-white/10">
                                                {item.type === 'video' ? (
                                                    <video src={item.url} className="w-full h-full object-cover bg-black" muted loop playsInline />
                                                ) : (
                                                    <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" />
                                                )}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2 text-white">
                                                    <p className="text-xs font-semibold truncate">{item.prompt}</p>
                                                    <div className="flex items-center justify-center gap-2 mt-1">
                                                         <button onClick={() => onUseHistoryItem(item)} className="p-1.5 bg-white/20 rounded-md hover:bg-white/40" title={item.type === 'video' ? "Carregar vídeo" : "Usar esta imagem"}><PencilIcon /></button>
                                                         <button onClick={() => handleDeleteHistoryItem(item.id)} className="p-1.5 bg-white/20 rounded-md hover:bg-red-500" title="Apagar"><TrashIcon /></button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-center text-slate-500 dark:text-gray-400 py-10">Seu histórico de imagens geradas aparecerá aqui.</p>
                                )}
                            </div>
                        )}
                        {activeTab === 'about' && (
                            <div>
                                <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Sobre o Vortex AI Studio</h3>
                                <div className="space-y-4 text-slate-600 dark:text-gray-300 leading-relaxed">
                                    <p><strong>Vortex AI Studio</strong> é uma ferramenta de ponta para criação e edição de imagens, projetada para capacitar criadores, designers e profissionais de marketing a dar vida às suas visões com o poder da inteligência artificial.</p>
                                    <p><strong>Versão:</strong> 1.0.0</p>
                                    <p>Nosso objetivo é fornecer um ambiente intuitivo e poderoso, onde a criatividade não tem limites. Desde a geração de logos e mockups profissionais até a criação de campanhas de anúncios completas, o Vortex está aqui para ser seu parceiro criativo.</p>
                                    <p>Para suporte, sugestões ou parcerias, entre em contato conosco através de nossos canais oficiais.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};


export default App;
