
import React from 'react';

export type Mode = 'create' | 'edit' | 'assistant';

export type CreateFunction = 'free' | 'magic-edit' | 'text' | 'packaging' | 'mockup' | 'sales-ad' | 'product-design' | 'studio-object' | 'pro-photo' | 'video' | 'social-post';
export type EditFunction = 'add-remove' | 'retouch' | 'style' | 'compose' | 'improve' | 'remove-bg';

export type AdTemplate = 'physical-product' | 'promotion';
export type LogoStyle = 'minimalist' | 'modern' | 'vintage' | 'playful' | 'elegant' | 'geometric';
export type ProPhotoStyle = 'empresarial' | 'profissional-dark' | 'moda-fashion' | 'dupla-exposicao-pb' | 'close-up-pb' | 'rembrandt-pb' | 'poder-vermelho' | 'alta-moda-carmesim' | 'editorial-de-luxo';
export type LogoMode = 'create-from-scratch' | 'enhance-existing';


export interface FunctionCardData {
  id: CreateFunction | EditFunction | string;
  name: string;
  icon: React.ReactElement;
  requiresTwo?: boolean;
  description?: string;
}

export interface StylePresetData {
    id: string;
    name: string;
    icon: React.ReactElement;
    prompt: string;
    description?: string;
}

export interface AdVariation {
  imageUrl: string;
  copy: string;
}

export interface GenerationParams {
    mode: Mode;
    prompt: string;
    createFunction: CreateFunction;
    editFunction: EditFunction;
    image1: string | null;
    image2: string | null;
    mockupTemplates?: string[] | null;
    packagingTemplates?: string[] | null;
    adTemplate?: AdTemplate | null;
    proPhotoStyles?: ProPhotoStyle[];
    brandName?: string;
    logoStyle?: LogoStyle | null;
    colorPreference?: string;
    logoMode?: LogoMode;
    logoEnhancementStyle?: string | null;
    videoMode?: 'from-prompt' | 'animate-image' | 'animate-logo' | 'animate-product';
    aspectRatio?: string;
}

export interface AIConversationMessage {
  sender: 'ai' | 'user';
  text: string;
}

export interface AIConversationState {
  isActive: boolean;
  tool: 'mockup' | 'packaging' | 'logo' | null;
  selectedTemplateName: string | null;
  messages: AIConversationMessage[];
}

export interface VortexAssistantMessage {
  sender: 'ai' | 'user';
  text: string;
  options?: string[];
}

export interface HistoryItem {
  id: string;
  type: 'image' | 'video' | 'ad';
  url: string;
  prompt: string;
  timestamp: number;
  adCopy?: string;
}
