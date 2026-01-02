/**
 * Sprite Animation Store
 * Zustand store for managing animation state across all animated entities
 */

import { create } from 'zustand';
import type {
  AnimationInstance,
  AnimationState,
  SpriteDirection,
  AnimatedEntityType,
  AnimationEventCallback,
  AnimationEvent,
  SpriteSheetConfig,
  SpriteFrame,
} from './types';

interface AnimationStore {
  // Registered sprite sheets
  spriteSheets: Map<string, SpriteSheetConfig>;

  // Loaded sprite sheet images
  loadedImages: Map<string, HTMLImageElement>;

  // Active animation instances
  instances: Map<string, AnimationInstance>;

  // Event listeners
  eventListeners: AnimationEventCallback[];

  // Actions
  registerSpriteSheet: (config: SpriteSheetConfig) => Promise<void>;
  unregisterSpriteSheet: (id: string) => void;

  createInstance: (
    entityId: string,
    entityType: AnimatedEntityType,
    spriteSheetId: string,
    initialState?: AnimationState,
    initialDirection?: SpriteDirection
  ) => void;

  removeInstance: (entityId: string) => void;

  setAnimationState: (
    entityId: string,
    state: AnimationState,
    force?: boolean,
    onComplete?: () => void
  ) => void;

  queueAnimationState: (entityId: string, state: AnimationState) => void;

  setDirection: (entityId: string, direction: SpriteDirection) => void;

  update: (deltaTime: number) => void;

  getCurrentFrame: (entityId: string) => SpriteFrame | null;

  getImage: (entityId: string) => HTMLImageElement | null;

  getInstance: (entityId: string) => AnimationInstance | null;

  addEventListener: (callback: AnimationEventCallback) => () => void;

  reset: () => void;
}

export const useAnimationStore = create<AnimationStore>((set, get) => ({
  spriteSheets: new Map(),
  loadedImages: new Map(),
  instances: new Map(),
  eventListeners: [],

  registerSpriteSheet: async (config: SpriteSheetConfig) => {
    const { spriteSheets, loadedImages } = get();

    // Already registered
    if (spriteSheets.has(config.id)) {
      return;
    }

    // Load the image
    const img = new Image();
    img.src = config.imagePath;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to load sprite sheet: ${config.imagePath}`));
    });

    set({
      spriteSheets: new Map(spriteSheets).set(config.id, config),
      loadedImages: new Map(loadedImages).set(config.id, img),
    });
  },

  unregisterSpriteSheet: (id: string) => {
    const { spriteSheets, loadedImages, instances } = get();

    const newSheets = new Map(spriteSheets);
    newSheets.delete(id);

    const newImages = new Map(loadedImages);
    newImages.delete(id);

    // Remove any instances using this sprite sheet
    const newInstances = new Map(instances);
    for (const [entityId, instance] of newInstances) {
      if (instance.spriteSheetId === id) {
        newInstances.delete(entityId);
      }
    }

    set({
      spriteSheets: newSheets,
      loadedImages: newImages,
      instances: newInstances,
    });
  },

  createInstance: (
    entityId: string,
    entityType: AnimatedEntityType,
    spriteSheetId: string,
    initialState: AnimationState = 'idle',
    initialDirection: SpriteDirection = 'down'
  ) => {
    const { instances, spriteSheets } = get();

    if (!spriteSheets.has(spriteSheetId)) {
      console.warn(`Sprite sheet not found: ${spriteSheetId}`);
      return;
    }

    const newInstance: AnimationInstance = {
      entityId,
      entityType,
      spriteSheetId,
      currentState: initialState,
      currentFrame: 0,
      currentDirection: initialDirection,
      elapsedTime: 0,
      isPlaying: true,
    };

    set({
      instances: new Map(instances).set(entityId, newInstance),
    });
  },

  removeInstance: (entityId: string) => {
    const { instances } = get();
    const newInstances = new Map(instances);
    newInstances.delete(entityId);
    set({ instances: newInstances });
  },

  setAnimationState: (
    entityId: string,
    state: AnimationState,
    force: boolean = false,
    onComplete?: () => void
  ) => {
    const { instances, spriteSheets } = get();
    const instance = instances.get(entityId);

    if (!instance) return;

    // Don't interrupt if same state and not forced
    if (instance.currentState === state && !force) return;

    const config = spriteSheets.get(instance.spriteSheetId);
    if (!config || !config.animations[state]) {
      console.warn(`Animation state not found: ${state} for ${instance.spriteSheetId}`);
      return;
    }

    const newInstances = new Map(instances);
    newInstances.set(entityId, {
      ...instance,
      currentState: state,
      currentFrame: 0,
      elapsedTime: 0,
      isPlaying: true,
      onComplete,
      queuedState: undefined,
    });

    set({ instances: newInstances });
  },

  queueAnimationState: (entityId: string, state: AnimationState) => {
    const { instances } = get();
    const instance = instances.get(entityId);

    if (!instance) return;

    const newInstances = new Map(instances);
    newInstances.set(entityId, {
      ...instance,
      queuedState: state,
    });

    set({ instances: newInstances });
  },

  setDirection: (entityId: string, direction: SpriteDirection) => {
    const { instances } = get();
    const instance = instances.get(entityId);

    if (!instance || instance.currentDirection === direction) return;

    const newInstances = new Map(instances);
    newInstances.set(entityId, {
      ...instance,
      currentDirection: direction,
    });

    set({ instances: newInstances });
  },

  update: (deltaTime: number) => {
    const { instances, spriteSheets, eventListeners } = get();

    if (instances.size === 0) return;

    const newInstances = new Map(instances);
    const events: AnimationEvent[] = [];

    for (const [entityId, instance] of newInstances) {
      if (!instance.isPlaying) continue;

      const config = spriteSheets.get(instance.spriteSheetId);
      if (!config) continue;

      const animDef = config.animations[instance.currentState];
      if (!animDef) continue;

      // Update elapsed time
      const newElapsed = instance.elapsedTime + deltaTime;
      const frameDuration = animDef.frameDuration;

      // Check if we need to advance frame
      if (newElapsed >= frameDuration) {
        const framesAdvanced = Math.floor(newElapsed / frameDuration);
        let newFrame = instance.currentFrame + framesAdvanced;
        let newElapsedRemainder = newElapsed % frameDuration;

        // Handle animation completion
        if (newFrame >= animDef.frameCount) {
          if (animDef.loop) {
            // Loop animation
            newFrame = newFrame % animDef.frameCount;
            events.push({
              type: 'loop',
              entityId,
              state: instance.currentState,
              frame: newFrame,
              timestamp: performance.now(),
            });
          } else {
            // Animation complete
            newFrame = animDef.frameCount - 1;
            newElapsedRemainder = 0;

            events.push({
              type: 'complete',
              entityId,
              state: instance.currentState,
              frame: newFrame,
              timestamp: performance.now(),
            });

            // Call onComplete callback
            if (instance.onComplete) {
              instance.onComplete();
            }

            // Check for queued state
            if (instance.queuedState) {
              const queuedState = instance.queuedState;
              newInstances.set(entityId, {
                ...instance,
                currentState: queuedState,
                currentFrame: 0,
                elapsedTime: 0,
                isPlaying: true,
                queuedState: undefined,
                onComplete: undefined,
              });
              continue;
            } else {
              // Stop playing and return to idle
              newInstances.set(entityId, {
                ...instance,
                currentFrame: newFrame,
                elapsedTime: newElapsedRemainder,
                isPlaying: false,
              });

              // Auto-transition to idle after non-looping animation
              if (config.animations['idle']) {
                newInstances.set(entityId, {
                  ...instance,
                  currentState: 'idle',
                  currentFrame: 0,
                  elapsedTime: 0,
                  isPlaying: true,
                  onComplete: undefined,
                  queuedState: undefined,
                });
              }
              continue;
            }
          }
        }

        // Frame changed event
        if (newFrame !== instance.currentFrame) {
          events.push({
            type: 'frame',
            entityId,
            state: instance.currentState,
            frame: newFrame,
            timestamp: performance.now(),
          });
        }

        newInstances.set(entityId, {
          ...instance,
          currentFrame: newFrame,
          elapsedTime: newElapsedRemainder,
        });
      } else {
        // Just update elapsed time
        newInstances.set(entityId, {
          ...instance,
          elapsedTime: newElapsed,
        });
      }
    }

    set({ instances: newInstances });

    // Emit events
    for (const event of events) {
      for (const listener of eventListeners) {
        listener(event);
      }
    }
  },

  getCurrentFrame: (entityId: string): SpriteFrame | null => {
    const { instances, spriteSheets } = get();
    const instance = instances.get(entityId);

    if (!instance) return null;

    const config = spriteSheets.get(instance.spriteSheetId);
    if (!config) return null;

    const animDef = config.animations[instance.currentState];
    if (!animDef) return null;

    // Calculate row based on animation and direction
    let row = animDef.row;

    // Add direction offset if sprite sheet has directional rows
    if (config.directions) {
      const dirOffset = config.directions[instance.currentDirection] ?? 0;
      row += dirOffset;
    }

    // Calculate x/y position in sprite sheet
    const frameX = instance.currentFrame * config.frameWidth;
    const frameY = row * config.frameHeight;

    return {
      x: frameX,
      y: frameY,
      width: config.frameWidth,
      height: config.frameHeight,
    };
  },

  getImage: (entityId: string): HTMLImageElement | null => {
    const { instances, loadedImages } = get();
    const instance = instances.get(entityId);

    if (!instance) return null;

    return loadedImages.get(instance.spriteSheetId) ?? null;
  },

  getInstance: (entityId: string): AnimationInstance | null => {
    return get().instances.get(entityId) ?? null;
  },

  addEventListener: (callback: AnimationEventCallback) => {
    set((state) => ({
      eventListeners: [...state.eventListeners, callback],
    }));

    // Return unsubscribe function
    return () => {
      set((state) => ({
        eventListeners: state.eventListeners.filter((cb) => cb !== callback),
      }));
    };
  },

  reset: () => {
    set({
      instances: new Map(),
      // Keep sprite sheets loaded
    });
  },
}));

// Selector hooks for performance
export const useAnimationInstance = (entityId: string) =>
  useAnimationStore((state) => state.instances.get(entityId));

export const useSpriteSheet = (sheetId: string) =>
  useAnimationStore((state) => state.spriteSheets.get(sheetId));
