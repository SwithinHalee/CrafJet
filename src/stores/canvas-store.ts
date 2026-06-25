import { create } from "zustand";

export interface CanvasElement {
  id: string;
  type: "text" | "image" | "shape";
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  props: Record<string, unknown>;
}

interface CanvasState {
  canvasJson: Record<string, unknown> | null;
  elements: CanvasElement[];
  selectedElementId: string | null;
  zoom: number;
  isDirty: boolean;

  setCanvasJson: (json: Record<string, unknown> | null) => void;
  setElements: (elements: CanvasElement[]) => void;
  addElement: (element: CanvasElement) => void;
  updateElement: (id: string, props: Partial<CanvasElement>) => void;
  removeElement: (id: string) => void;
  reorderElement: (id: string, direction: "up" | "down" | "top" | "bottom") => void;
  selectElement: (id: string | null) => void;
  setZoom: (zoom: number) => void;
  resetCanvas: () => void;
}

export const useCanvasStore = create<CanvasState>()((set) => ({
  canvasJson: null,
  elements: [],
  selectedElementId: null,
  zoom: 1,
  isDirty: false,

  setCanvasJson: (json) => set({ canvasJson: json, isDirty: true }),

  setElements: (elements) => set({ elements, isDirty: true }),

  addElement: (element) =>
    set((state) => ({
      elements: [...state.elements, element],
      isDirty: true,
    })),

  updateElement: (id, props) =>
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, ...props } : el
      ),
      isDirty: true,
    })),

  removeElement: (id) =>
    set((state) => ({
      elements: state.elements.filter((el) => el.id !== id),
      selectedElementId:
        state.selectedElementId === id ? null : state.selectedElementId,
      isDirty: true,
    })),

  reorderElement: (id, direction) =>
    set((state) => {
      const elements = [...state.elements];
      const index = elements.findIndex((el) => el.id === id);
      if (index === -1) return state;

      const element = elements[index];
      elements.splice(index, 1);

      let newIndex = index;
      switch (direction) {
        case "up":
          newIndex = Math.min(index + 1, elements.length);
          break;
        case "down":
          newIndex = Math.max(0, index - 1);
          break;
        case "top":
          newIndex = elements.length;
          break;
        case "bottom":
          newIndex = 0;
          break;
      }

      const reindexed = elements
        .slice(0, newIndex)
        .concat([element])
        .concat(elements.slice(newIndex))
        .map((el, i) => ({ ...el, zIndex: i }));

      return { elements: reindexed, isDirty: true };
    }),

  selectElement: (id) => set({ selectedElementId: id }),

  setZoom: (zoom) => set({ zoom }),

  resetCanvas: () =>
    set({
      canvasJson: null,
      elements: [],
      selectedElementId: null,
      zoom: 1,
      isDirty: false,
    }),
}));
