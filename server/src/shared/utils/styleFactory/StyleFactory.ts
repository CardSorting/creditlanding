/**
 * Style Factory
 * Factory pattern for creating style-specific trait factories
 */

import { StyleTraitFactory } from './types';
import { BaseStyleFactory } from './BaseStyleFactory';
import { CyberpunkStyleFactory } from './styles/CyberpunkStyleFactory';
import { WatercolorStyleFactory } from './styles/WatercolorStyleFactory';
import { PixelArtStyleFactory } from './styles/PixelArtStyleFactory';
import { AnimeStyleFactory } from './styles/AnimeStyleFactory';
import { OilPaintingStyleFactory } from './styles/OilPaintingStyleFactory';
import { ThreeDRenderStyleFactory } from './styles/ThreeDRenderStyleFactory';
import { PencilSketchStyleFactory } from './styles/PencilSketchStyleFactory';
import { PopArtStyleFactory } from './styles/PopArtStyleFactory';

/**
 * Main factory class for creating style-specific trait factories
 */
export class StyleFactory {
  private static factories: Map<string, StyleTraitFactory> = new Map();
  private static initialized = false;
  
  /**
   * Initialize all style factories
   * Call this once at application startup
   */
  static initialize(): void {
    if (this.initialized) {
      return;
    }
    
    // Register all style factories
    this.register('cyberpunk', new CyberpunkStyleFactory());
    this.register('watercolor', new WatercolorStyleFactory());
    this.register('pixel-art', new PixelArtStyleFactory());
    this.register('anime', new AnimeStyleFactory());
    this.register('oil-painting', new OilPaintingStyleFactory());
    this.register('3d-render', new ThreeDRenderStyleFactory());
    this.register('pencil-sketch', new PencilSketchStyleFactory());
    this.register('pop-art', new PopArtStyleFactory());
    
    this.initialized = true;
  }
  
  /**
   * Register a style factory
   */
  static register(styleId: string, factory: StyleTraitFactory): void {
    this.factories.set(styleId, factory);
  }
  
  /**
   * Create a style factory instance
   */
  static create(styleId: string): StyleTraitFactory {
    if (!this.initialized) {
      this.initialize();
    }
    
    const factory = this.factories.get(styleId);
    if (!factory) {
      throw new Error(`Style factory not found: ${styleId}. Available styles: ${Array.from(this.factories.keys()).join(', ')}`);
    }
    
    return factory;
  }
  
  /**
   * Get all registered style IDs
   */
  static getAvailableStyles(): string[] {
    if (!this.initialized) {
      this.initialize();
    }
    return Array.from(this.factories.keys());
  }
  
  /**
   * Check if a style is available
   */
  static hasStyle(styleId: string): boolean {
    if (!this.initialized) {
      this.initialize();
    }
    return this.factories.has(styleId);
  }
}

