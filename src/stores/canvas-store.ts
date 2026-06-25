import { create } from "zustand";

interface CanvasDimensions {
  width: number;
  height: number;
  unit: string;
}

interface CanvasState {
  canvasJson: Record<string, unknown> | null;
  canvasDimensions: CanvasDimensions | null;
  selectedElementId: string | null;
  zoom: number;
  isDirty: boolean;
  undoStack: Record<string, unknown>[];
  redoStack: Record<string, unknown>[];
  canUndo: boolean;
  canRedo: boolean;

  setCanvasJson: (json: Record<string, unknown> | null) => void;
  setCanvasDimensions: (dimensions: CanvasDimensions | null) => void;
  selectElement: (id: string | null) => void;
  setZoom: (zoom: number) => void;
  resetCanvas: () => void;
  pushUndo: (json: Record<string, unknown>) => void;
  undo: () => Record<string, unknown> | null;
  redo: () => Record<string, unknown> | null;
  setIsDirty: (dirty: boolean) => void;
}

const MAX_HISTORY = 50;

export const useCanvasStore = create<CanvasState>()((set, get) => ({
  canvasJson: null,
  canvasDimensions: null,
  selectedElementId: null,
  zoom: 1,
  isDirty: false,
  undoStack: [],
  redoStack: [],
  canUndo: false,
  canRedo: false,

  setCanvasJson: (json) => set({ canvasJson: json, isDirty: true }),
  setCanvasDimensions: (dimensions) => set({ canvasDimensions: dimensions }),

  selectElement: (id) => set({ selectedElementId: id }),

  setZoom: (zoom) => set({ zoom }),

  setIsDirty: (dirty) => set({ isDirty: dirty }),

  resetCanvas: () =>
    set({
      canvasJson: null,
      selectedElementId: null,
      zoom: 1,
      isDirty: false,
      undoStack: [],
      redoStack: [],
      canUndo: false,
      canRedo: false,
    }),

  pushUndo: (json) =>
    set((state) => {
      const undoStack = [...state.undoStack, json].slice(-MAX_HISTORY);
      return { undoStack, redoStack: [], canUndo: true, canRedo: false };
    }),

  undo: () => {
    const { undoStack } = get();
    if (undoStack.length < 2) return null;

    const stack = [...undoStack];
    const current = stack.pop()!;
    const prev = stack[stack.length - 1] || null;

    set({
      undoStack: stack,
      redoStack: [...get().redoStack, current],
      canvasJson: prev,
      canUndo: stack.length >= 2,
      canRedo: true,
      isDirty: true,
    });

    return prev;
  },

  redo: () => {
    const { redoStack } = get();
    if (redoStack.length === 0) return null;

    const stack = [...redoStack];
    const next = stack.pop()!;

    set({
      redoStack: stack,
      undoStack: [...get().undoStack, next],
      canvasJson: next,
      canUndo: true,
      canRedo: stack.length > 0,
      isDirty: true,
    });

    return next;
  },
}));
