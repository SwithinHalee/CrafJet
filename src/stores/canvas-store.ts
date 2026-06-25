import { create } from "zustand";

interface CanvasState {
  canvasJson: Record<string, unknown> | null;
  selectedElementId: string | null;
  zoom: number;
  isDirty: boolean;
  undoStack: Record<string, unknown>[];
  redoStack: Record<string, unknown>[];
  canUndo: boolean;
  canRedo: boolean;

  setCanvasJson: (json: Record<string, unknown> | null) => void;
  selectElement: (id: string | null) => void;
  setZoom: (zoom: number) => void;
  resetCanvas: () => void;
  pushUndo: (json: Record<string, unknown>) => void;
  undo: () => Record<string, unknown> | null;
  redo: () => Record<string, unknown> | null;
}

const MAX_HISTORY = 50;

export const useCanvasStore = create<CanvasState>()((set, get) => ({
  canvasJson: null,
  selectedElementId: null,
  zoom: 1,
  isDirty: false,
  undoStack: [],
  redoStack: [],
  canUndo: false,
  canRedo: false,

  setCanvasJson: (json) => set({ canvasJson: json, isDirty: true }),

  selectElement: (id) => set({ selectedElementId: id }),

  setZoom: (zoom) => set({ zoom }),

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
    const { undoStack, canvasJson } = get();
    if (undoStack.length < 2 && !canvasJson) return null;
    const stack = [...undoStack];
    const current = stack.pop() || canvasJson;
    if (!current) return null;
    const prev = stack[stack.length - 1] || null;
    set({
      undoStack: stack,
      redoStack: [...get().redoStack, current as Record<string, unknown>],
      canUndo: stack.length >= 1,
      canRedo: true,
    });
    return prev as Record<string, unknown> | null;
  },

  redo: () => {
    const { redoStack } = get();
    if (redoStack.length === 0) return null;
    const stack = [...redoStack];
    const next = stack.pop()!;
    set({
      redoStack: stack,
      undoStack: [...get().undoStack, next],
      canUndo: true,
      canRedo: stack.length > 0,
    });
    return next;
  },
}));
