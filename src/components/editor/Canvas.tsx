"use client";

import { useEffect, useRef, useCallback, useState, useMemo } from "react";
import {
  Canvas as FabricCanvas,
  Rect,
  IText,
  Circle,
  FabricImage,
  FabricObject,
} from "fabric";
import { Type, Square, Circle as CircleIcon, Image as ImageIcon, ArrowUpToLine, ArrowDownToLine, ZoomIn, ZoomOut, Undo2, Redo2, Grid3x3 } from "lucide-react";
import { useCanvasStore } from "@/stores/canvas-store";

interface CanvasWrapperProps {
  width: number;
  height: number;
  unit: string;
  onDesignSave?: (json: Record<string, unknown>, dataUrl: string) => void;
  initialJson?: Record<string, unknown> | null;
}

const PPI = 300;
const MAX_CANVAS_PX = 3000;
const RULER_SIZE = 24;

function clampCanvasSize(wMm: number, hMm: number): { wPx: number; hPx: number } {
  const safeW = Math.max(wMm || 1, 1);
  const safeH = Math.max(hMm || 1, 1);
  let wPx = Math.round(safeW * (PPI / 25.4));
  let hPx = Math.round(safeH * (PPI / 25.4));
  const maxDim = Math.max(wPx, hPx);
  if (maxDim > MAX_CANVAS_PX) {
    const scale = MAX_CANVAS_PX / maxDim;
    wPx = Math.round(wPx * scale);
    hPx = Math.round(hPx * scale);
  }
  return { wPx: Math.max(wPx, 1), hPx: Math.max(hPx, 1) };
}

export function CanvasWrapper({ width, height, unit, onDesignSave, initialJson }: CanvasWrapperProps) {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const canvasCenterRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const [activeType, setActiveType] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [jsonEditorOpen, setJsonEditorOpen] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const jsonUserEditing = useRef(false);
  const jsonEditorOpenRef = useRef(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const snapEnabledRef = useRef(true);
  const guideLinesRef = useRef<FabricObject[]>([]);

  const {
    setCanvasJson,
    setCanvasDimensions,
    canvasDimensions,
    selectElement,
    pushUndo,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useCanvasStore();

  const effW = canvasDimensions?.width ?? width;
  const effH = canvasDimensions?.height ?? height;
  const effUnit = canvasDimensions?.unit ?? unit;

  const { wPx: canvasWidth, hPx: canvasHeight } = clampCanvasSize(effW, effH);

  const dimsRef = useRef({ width: effW, height: effH, unit: effUnit });
  dimsRef.current = { width: effW, height: effH, unit: effUnit };

  const baseScale = containerSize.width > 0 && containerSize.height > 0
    ? Math.min(
        (containerSize.width - 48) / canvasWidth,
        (containerSize.height - 48) / canvasHeight,
      )
    : 0;
  const displayWidth = Math.round(canvasWidth * Math.max(baseScale, 0.1) * zoom);
  const displayHeight = Math.round(canvasHeight * Math.max(baseScale, 0.1) * zoom);
  const pxPerMm = effW > 0 ? displayWidth / effW : 0;

  const getSelectedId = useCallback((obj: FabricObject) => {
    return (
      ((obj as unknown as Record<string, unknown>).customId as string) ||
      (obj.get("id") as string) ||
      null
    );
  }, []);

  const updateActiveType = useCallback(() => {
    const c = fabricRef.current;
    const active = c?.getActiveObject();
    setActiveType(active?.type || null);
  }, []);

  useEffect(() => {
    const el = canvasCenterRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width: w, height: h } = entries[0].contentRect;
      setContainerSize({ width: w, height: h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!canvasElRef.current || fabricRef.current) return;
    if (!canvasWidth || !canvasHeight) return;
    let disposed = false;

    const canvas = new FabricCanvas(canvasElRef.current, {
      width: canvasWidth,
      height: canvasHeight,
      backgroundColor: "#ffffff",
      selection: true,
      preserveObjectStacking: true,
      renderOnAddRemove: true,
    });

    const wrapper = canvasElRef.current.parentElement;
    if (wrapper) {
      wrapper.style.overflow = "hidden";
    }

    canvas.on("selection:created", (e) => {
      if (e.selected?.[0]) selectElement(getSelectedId(e.selected[0]));
      updateActiveType();
    });
    canvas.on("selection:updated", (e) => {
      if (e.selected?.[0]) selectElement(getSelectedId(e.selected[0]));
      updateActiveType();
    });
    canvas.on("selection:cleared", () => {
      selectElement(null);
      setActiveType(null);
    });
    canvas.on("object:modified", () => {
      if (disposed) return;
      const json = getCanvasJsonWithInfo();
      if (!json) return;
      setCanvasJson(json);
      pushUndo(json);
      updateActiveType();
      if (jsonEditorOpenRef.current && !jsonUserEditing.current) {
        setJsonText(JSON.stringify(json, null, 2));
      }
      guideLinesRef.current.forEach((l) => canvas.remove(l));
      guideLinesRef.current = [];
    });

    canvas.on("object:moving", (e) => {
      if (disposed) return;
      if (!snapEnabledRef.current) return;
      const obj = e.target;
      if (!obj) return;

      guideLinesRef.current.forEach((l) => canvas.remove(l));
      guideLinesRef.current = [];

      const SNAP = 10;
      const GRID_SNAP = 4;
      const GRID = 20;
      const l = obj.left ?? 0;
      const t = obj.top ?? 0;
      const aW = (obj.width ?? 0) * (obj.scaleX ?? 1);
      const aH = (obj.height ?? 0) * (obj.scaleY ?? 1);
      const r = l + aW;
      const b = t + aH;
      const cx = l + aW / 2;
      const cy = t + aH / 2;
      const cW = canvasWidth;
      const cH = canvasHeight;

      let snapX: number | null = null;
      let snapY: number | null = null;
      let vLineX = 0;
      let hLineY = 0;

      const trySnap = (val: number, target: number, axis: "x" | "y", threshold: number = SNAP) => {
        if (Math.abs(val - target) >= threshold) return;
        const delta = target - val;
        if (axis === "x") { if (snapX === null) { snapX = delta; vLineX = target; } }
        else { if (snapY === null) { snapY = delta; hLineY = target; } }
      };

      const gridSnapX = (val: number) => Math.round(val / GRID) * GRID;
      const gridSnapY = (val: number) => Math.round(val / GRID) * GRID;

      trySnap(l, 0, "x");
      trySnap(r, cW, "x");
      trySnap(cx, cW / 2, "x");
      trySnap(t, 0, "y");
      trySnap(b, cH, "y");
      trySnap(cy, cH / 2, "y");

      trySnap(l, gridSnapX(l), "x", GRID_SNAP);
      trySnap(r, gridSnapX(r), "x", GRID_SNAP);
      trySnap(cx, gridSnapX(cx), "x", GRID_SNAP);
      trySnap(t, gridSnapY(t), "y", GRID_SNAP);
      trySnap(b, gridSnapY(b), "y", GRID_SNAP);
      trySnap(cy, gridSnapY(cy), "y", GRID_SNAP);

      if (snapX !== null) obj.set("left", l + snapX);
      if (snapY !== null) obj.set("top", t + snapY);

      if (snapX !== null) {
        const line = new Rect({ left: vLineX - 0.5, top: 0, width: 1, height: cH, fill: "#3b82f6", selectable: false, evented: false, opacity: 0.7 });
        canvas.add(line);
        guideLinesRef.current.push(line);
      }
      if (snapY !== null) {
        const line = new Rect({ left: 0, top: hLineY - 0.5, width: cW, height: 1, fill: "#3b82f6", selectable: false, evented: false, opacity: 0.7 });
        canvas.add(line);
        guideLinesRef.current.push(line);
      }
    });

    fabricRef.current = canvas;

    if (initialJson && Object.keys(initialJson).length > 0) {
      canvas.loadFromJSON(initialJson as unknown as Record<string, unknown>).then(() => {
        if (disposed) return;
        canvas.renderAll();
        setCanvasJson(initialJson);
      }).catch(() => {});
    }

    return () => {
      disposed = true;
      try { canvas.dispose(); } catch {}
      fabricRef.current = null;
    };
  }, [
    canvasWidth, canvasHeight,
    getSelectedId, setCanvasJson, selectElement, pushUndo,
    updateActiveType, initialJson,
  ]);

  useEffect(() => {
    const c = fabricRef.current;
    const wrapper = canvasElRef.current?.parentElement;
    if (!c || !wrapper) return;
    wrapper.style.width = `${displayWidth}px`;
    wrapper.style.height = `${displayHeight}px`;
    c.setDimensions({ width: displayWidth, height: displayHeight }, { cssOnly: true });
    c.renderAll();
  }, [displayWidth, displayHeight]);

  useEffect(() => {
    const el = canvasWrapperRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.15 : 0.15;
      setZoom((v) => Math.min(Math.max(v + delta, 0.25), 5));
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, []);

  useEffect(() => {
    const c = fabricRef.current;
    if (!c) return;
    c.setDimensions({ width: canvasWidth, height: canvasHeight }, { backstoreOnly: true });
    c.renderAll();
  }, [canvasWidth, canvasHeight]);

  const zoomIn = useCallback(() => {
    setZoom((v) => Math.min(v + 0.25, 5));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((v) => Math.max(v - 0.25, 0.25));
  }, []);

  const zoomReset = useCallback(() => {
    setZoom(1);
  }, []);

  const toggleSnap = useCallback(() => {
    setSnapEnabled((prev) => {
      const next = !prev;
      snapEnabledRef.current = next;
      return next;
    });
  }, []);

  const getCanvasJsonWithInfo = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return null;
    const json = c.toJSON() as Record<string, unknown>;
    (json as Record<string, unknown>)._canvasInfo = { ...dimsRef.current };
    return json;
  }, []);

  const syncToJsonEditor = useCallback(() => {
    const json = getCanvasJsonWithInfo();
    if (json) {
      setJsonText(JSON.stringify(json, null, 2));
    }
  }, [getCanvasJsonWithInfo]);

  const jsonEditorToggle = useCallback(() => {
    setJsonEditorOpen((prev) => {
      const next = !prev;
      jsonEditorOpenRef.current = next;
      if (!prev) {
        setJsonError(null);
        setTimeout(() => syncToJsonEditor(), 0);
      }
      return next;
    });
  }, [syncToJsonEditor]);

  const handleJsonChange = useCallback((value: string) => {
    setJsonText(value);
    jsonUserEditing.current = true;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const c = fabricRef.current;
      if (!c) return;
      try {
        const parsed = JSON.parse(value);
        setJsonError(null);
        const info = (parsed as Record<string, unknown>)._canvasInfo as
          | { width: number; height: number; unit: string }
          | undefined;
        if (info) setCanvasDimensions(info);
        c.loadFromJSON(parsed as Record<string, unknown>).then(() => {
          if (!fabricRef.current) return;
          c.renderAll();
          setCanvasJson(parsed);
        }).catch(() => {});
      } catch (err) {
        setJsonError(err instanceof SyntaxError ? "Invalid JSON" : String(err));
      } finally {
        jsonUserEditing.current = false;
      }
    }, 600);
  }, [setCanvasDimensions, setCanvasJson]);

  const captureUndo = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const json = getCanvasJsonWithInfo();
    if (!json) return;
    setCanvasJson(json);
    pushUndo(json);
    if (jsonEditorOpenRef.current && !jsonUserEditing.current) {
      setJsonText(JSON.stringify(json, null, 2));
    }
  }, [getCanvasJsonWithInfo, setCanvasJson, pushUndo]);

  const addText = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const text = new IText("Edit me", {
      left: 100,
      top: 100,
      fontSize: 24,
      fill: "#171717",
      fontFamily: "Arial",
    });
    (text as unknown as Record<string, unknown>).customId = `text-${Date.now()}`;
    c.add(text);
    c.setActiveObject(text);
    c.renderAll();
    captureUndo();
    setActiveType("i-text");
  }, [captureUndo]);

  const addRect = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const rect = new Rect({
      left: 150,
      top: 150,
      width: 100,
      height: 100,
      fill: "#2563eb",
      rx: 4,
      ry: 4,
    });
    (rect as unknown as Record<string, unknown>).customId = `rect-${Date.now()}`;
    c.add(rect);
    c.setActiveObject(rect);
    c.renderAll();
    captureUndo();
    setActiveType("rect");
  }, [captureUndo]);

  const addCircleShape = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const circle = new Circle({
      left: 200,
      top: 200,
      radius: 50,
      fill: "#10b981",
    });
    (circle as unknown as Record<string, unknown>).customId = `circle-${Date.now()}`;
    c.add(circle);
    c.setActiveObject(circle);
    c.renderAll();
    captureUndo();
    setActiveType("circle");
  }, [captureUndo]);

  const addImage = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const imgUrl = e.target?.result as string;
        if (!imgUrl) {
          alert("Failed to read image file.");
          return;
        }
        FabricImage.fromURL(imgUrl)
          .then((img) => {
            img.set({ left: 100, top: 100 });
            (img as unknown as Record<string, unknown>).customId = `img-${Date.now()}`;
            const maxDim = 300;
            if (img.width! > maxDim || img.height! > maxDim) {
              img.scaleToWidth(Math.min(img.width!, maxDim));
            }
            c.add(img);
            c.setActiveObject(img);
            c.renderAll();
            captureUndo();
            setActiveType("image");
          })
          .catch((err) => {
            console.error("Failed to load image onto canvas:", err);
            alert("Failed to load image. The file may be corrupted or too large.");
          });
      };
      reader.onerror = () => {
        alert("Failed to read the selected file. Please try another image.");
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }, [captureUndo]);

  const deleteSelected = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const active = c.getActiveObject();
    if (!active) return;
    if (active.type === "activeSelection") {
      const sel = active as unknown as { _objects: FabricObject[] };
      sel._objects.forEach((obj) => c.remove(obj));
    } else {
      c.remove(active);
    }
    c.discardActiveObject();
    c.renderAll();
    selectElement(null);
    setActiveType(null);
    captureUndo();
  }, [selectElement, captureUndo]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Backspace" || e.key === "Delete") {
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [deleteSelected]);

  const bringForward = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const active = c.getActiveObject();
    if (active) {
      c.bringObjectForward(active);
      c.renderAll();
    }
  }, []);

  const sendBackward = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const active = c.getActiveObject();
    if (active) {
      c.sendObjectBackwards(active);
      c.renderAll();
    }
  }, []);

  const applyPropToSelected = useCallback(
    (prop: string, value: unknown) => {
      const c = fabricRef.current;
      const active = c?.getActiveObject();
      if (!active) return;
      active.set(prop as keyof FabricObject, value as never);
      c!.renderAll();
      captureUndo();
    },
    [captureUndo]
  );

  const restoreFromJson = useCallback((json: Record<string, unknown>) => {
    const c = fabricRef.current;
    if (!c) return;
    const info = (json as unknown as Record<string, unknown>)._canvasInfo as
      | { width: number; height: number; unit: string }
      | undefined;
    if (info) {
      setCanvasDimensions(info);
      const { wPx: newBW, hPx: newBH } = clampCanvasSize(info.width, info.height);
      c.setDimensions({ width: newBW, height: newBH }, { backstoreOnly: true });
    }
    c.loadFromJSON(json as unknown as Record<string, unknown>).then(() => {
      if (!fabricRef.current) return;
      c.renderAll();
      setCanvasJson(json);
      updateActiveType();
    }).catch(() => {});
  }, [setCanvasDimensions, setCanvasJson, updateActiveType]);

  const handleUndo = useCallback(() => {
    const json = undo();
    if (json) restoreFromJson(json);
  }, [undo, restoreFromJson]);

  const handleRedo = useCallback(() => {
    const json = redo();
    if (json) restoreFromJson(json);
  }, [redo, restoreFromJson]);

  const withCanvasInfo = useCallback((json: Record<string, unknown>) => {
    const info = { width: dimsRef.current.width, height: dimsRef.current.height, unit: dimsRef.current.unit };
    return { ...json, canvasInfo: info } as Record<string, unknown>;
  }, []);

  const saveDesign = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const json = c.toJSON() as Record<string, unknown>;
    const dataUrl = c.toDataURL({ multiplier: 2, format: "png" });
    setCanvasJson(json);
    const link = document.createElement("a");
    link.download = "craftjet-design.png";
    link.href = dataUrl;
    link.click();
  }, [setCanvasJson]);

  const saveDesignJson = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const json = withCanvasInfo(c.toJSON() as Record<string, unknown>);
    setCanvasJson(json);
    const blob = new Blob([JSON.stringify(json, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = "craftjet-design.json";
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [setCanvasJson, withCanvasInfo]);

  const importFileRef = useRef<HTMLInputElement>(null);

  const importDesignJson = useCallback(() => {
    importFileRef.current?.click();
  }, []);

  const handleImportFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(reader.result as string);
        const info = raw.canvasInfo as { width: number; height: number; unit: string } | undefined;
        const { canvasInfo: _, ...rest } = raw;
        const undoJson = { ...rest, _canvasInfo: info ?? { width, height, unit } } as Record<string, unknown>;
        const c = fabricRef.current;
        if (!c) return;
        if (info) {
          setCanvasDimensions(info);
          const { wPx: newBW, hPx: newBH } = clampCanvasSize(info.width, info.height);
          c.setDimensions({ width: newBW, height: newBH }, { backstoreOnly: true });
        }
        c.loadFromJSON(undoJson).then(() => {
          if (!fabricRef.current) return;
          c.renderAll();
          setCanvasJson(undoJson);
          pushUndo(undoJson);
        }).catch(() => {});
      } catch {
        alert("Invalid JSON file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }, [setCanvasJson, setCanvasDimensions, pushUndo, width, height, unit]);

  return (
      <div className="flex flex-1">
        <div className="flex w-56 flex-col gap-1 overflow-y-auto border-r bg-white p-3">
          {(activeType === "i-text" || activeType === "textbox") && (
            <TextPropertiesPanel
              active={fabricRef.current?.getActiveObject()}
              applyProp={applyPropToSelected}
            />
          )}
          {(activeType === "rect" || activeType === "circle" || activeType === "ellipse" || activeType === "triangle") && (
            <ShapePropertiesPanel
              active={fabricRef.current?.getActiveObject()}
              applyProp={applyPropToSelected}
            />
          )}

          {activeType && (
            <>
              <div className="my-2 border-t" />
            </>
          )}

          <div className="my-2 border-t" />
          <ToolButton
            label="Save & Add to Cart"
            onClick={() => {
              const c = fabricRef.current;
              if (!c) return;
              const json = withCanvasInfo(c.toJSON() as Record<string, unknown>);
              const dataUrl = c.toDataURL({ multiplier: 2, format: "png" });
              setCanvasJson(json);
              onDesignSave?.(json, dataUrl);
            }}
            variant="primary"
          />
          <div className="my-2 border-t" />
          <ToolButton label="Export PNG" onClick={saveDesign} />
          <ToolButton label="Export JSON" onClick={saveDesignJson} />
          <ToolButton label="Import JSON" onClick={importDesignJson} />
          <input
            ref={importFileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImportFile}
          />

          <div className="my-2 border-t" />
          <ToolButton
            label={jsonEditorOpen ? "✕ Close JSON" : "{ } JSON Editor"}
            onClick={jsonEditorToggle}
            variant={jsonEditorOpen ? "danger" : "default"}
          />
        </div>

        <div
          ref={canvasWrapperRef}
          className="relative flex flex-col overflow-auto bg-zinc-100"
          style={{ flex: 1, minHeight: 0, scrollbarGutter: "stable" }}
        >
          <div
            ref={canvasCenterRef}
            className="flex flex-1 min-h-0 py-8"
          >
            <div style={{ margin: "auto", display: "grid", gridTemplateColumns: `${RULER_SIZE}px ${displayWidth}px ${RULER_SIZE}px`, gridTemplateRows: `${RULER_SIZE}px ${displayHeight}px` }}>
              <div style={{ gridColumn: 1, gridRow: 1, width: RULER_SIZE, height: RULER_SIZE, background: "#f0f0f0", borderBottom: "1px solid #d4d4d4", borderRight: "1px solid #d4d4d4" }} />
              <div style={{ gridColumn: 2, gridRow: 1 }}>
                <HorizontalRuler length={displayWidth} scale={pxPerMm} totalMm={effW} />
              </div>
              <div style={{ gridColumn: 2, gridRow: 2, width: displayWidth, height: displayHeight, boxShadow: "0 4px 24px rgba(0,0,0,0.12)" }}>
                <canvas ref={canvasElRef} />
              </div>
              <div style={{ gridColumn: 3, gridRow: 2, width: RULER_SIZE, height: displayHeight }}>
                <VerticalRuler length={displayHeight} scale={pxPerMm} totalMm={effH} />
              </div>
            </div>
          </div>
        </div>

        <div
          ref={toolbarRef}
          className="fixed z-50"
          style={{ left: "250px", top: "50%", transform: "translateY(-50%)" }}
        >
          <div className="flex flex-col items-center gap-1 rounded-lg border bg-white px-1.5 py-2 shadow-sm select-none">
            <button onClick={addText} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors" title="Text"><Type className="h-4 w-4" /></button>
            <span className="w-5 h-px bg-zinc-200" />
            <button onClick={addRect} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors" title="Rectangle"><Square className="h-4 w-4" /></button>
            <button onClick={addCircleShape} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors" title="Circle"><CircleIcon className="h-4 w-4" /></button>
            <button onClick={addImage} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors" title="Image"><ImageIcon className="h-4 w-4" /></button>
            <span className="w-5 h-px bg-zinc-200" />
            <button onClick={bringForward} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors" title="Bring Forward"><ArrowUpToLine className="h-4 w-4" /></button>
            <button onClick={sendBackward} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors" title="Send Backward"><ArrowDownToLine className="h-4 w-4" /></button>
            <span className="w-5 h-px bg-zinc-200" />
            <button onClick={zoomOut} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors" title="Zoom Out"><ZoomOut className="h-4 w-4" /></button>
            <button onClick={zoomReset} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors min-w-[40px] text-center text-xs font-medium" title="Reset Zoom">{Math.round(zoom * 100)}%</button>
            <button onClick={zoomIn} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors" title="Zoom In"><ZoomIn className="h-4 w-4" /></button>
            <span className="w-5 h-px bg-zinc-200" />
            <button onClick={handleUndo} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors disabled:opacity-30 disabled:pointer-events-none" title="Undo" disabled={!canUndo}><Undo2 className="h-4 w-4" /></button>
            <button onClick={handleRedo} className="rounded px-2 py-1.5 hover:bg-zinc-100 transition-colors disabled:opacity-30 disabled:pointer-events-none" title="Redo" disabled={!canRedo}><Redo2 className="h-4 w-4" /></button>
            <span className="w-5 h-px bg-zinc-200" />
            <button onClick={toggleSnap} className={`rounded px-2 py-1.5 transition-colors ${snapEnabled ? "bg-blue-100 text-blue-600" : "hover:bg-zinc-100"}`} title={snapEnabled ? "Snap On" : "Snap Off"}><Grid3x3 className="h-4 w-4" /></button>
          </div>
        </div>

      {jsonEditorOpen && (
        <div className="flex w-80 flex-col border-l bg-white">
          <div className="flex items-center justify-between border-b px-3 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Live JSON Editor
            </span>
            <span className="text-[10px] text-muted-foreground">600ms debounce</span>
          </div>
          <textarea
            className="flex-1 resize-none p-3 font-mono text-[11px] leading-relaxed outline-none"
            value={jsonText}
            onChange={(e) => handleJsonChange(e.target.value)}
            spellCheck={false}
          />
          {jsonError && (
            <div className="border-t border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-600">
              {jsonError}
            </div>
          )}
          <div className="border-t px-3 py-2 text-[10px] text-muted-foreground">
            Edit the Fabric.js JSON to update the canvas in real time.
          </div>
        </div>
      )}
    </div>
  );
}

function TextPropertiesPanel({
  active,
  applyProp,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  active: any;
  applyProp: (prop: string, value: unknown) => void;
}) {
  const fontSize = active?.fontSize ?? 24;
  const fill = active?.fill ?? "#171717";
  const fontFamily = active?.fontFamily ?? "Arial";
  const fontWeight = active?.fontWeight ?? "normal";
  const fontStyle = active?.fontStyle ?? "normal";
  const textAlign = active?.textAlign ?? "left";

  return (
    <>
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Text
      </p>
      <div className="flex gap-1">
        <select
          value={fontFamily}
          onChange={(e) => applyProp("fontFamily", e.target.value)}
          className="w-full rounded border px-2 py-1 text-xs"
        >
          <option value="Arial">Arial</option>
          <option value="Helvetica">Helvetica</option>
          <option value="Georgia">Georgia</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Courier New">Courier New</option>
          <option value="Verdana">Verdana</option>
        </select>
      </div>
      <div className="flex items-center gap-1">
        <input
          type="number"
          value={fontSize}
          min={8}
          max={200}
          onChange={(e) => applyProp("fontSize", parseInt(e.target.value, 10) || 24)}
          className="w-16 rounded border px-2 py-1 text-xs"
        />
        <button
          onClick={() => applyProp("fontWeight", fontWeight === "bold" ? "normal" : "bold")}
          className={`rounded border px-2 py-1 text-xs font-bold ${
            fontWeight === "bold" ? "bg-primary text-white" : ""
          }`}
        >
          B
        </button>
        <button
          onClick={() => applyProp("fontStyle", fontStyle === "italic" ? "normal" : "italic")}
          className={`rounded border px-2 py-1 text-xs italic ${
            fontStyle === "italic" ? "bg-primary text-white" : ""
          }`}
        >
          I
        </button>
      </div>
      <div className="flex gap-1">
        {["left", "center", "right"].map((align) => (
          <button
            key={align}
            onClick={() => applyProp("textAlign", align)}
            className={`rounded border px-2 py-1 text-[10px] ${
              textAlign === align ? "bg-primary text-white" : ""
            }`}
          >
            {align === "left" ? "◀" : align === "center" ? "↔" : "▶"}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1">
        <label className="text-[10px] text-muted-foreground">Color</label>
        <input
          type="color"
          value={typeof fill === "string" ? fill : "#171717"}
          onChange={(e) => applyProp("fill", e.target.value)}
          className="h-7 w-full rounded border"
        />
      </div>
    </>
  );
}

function ShapePropertiesPanel({
  active,
  applyProp,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  active: any;
  applyProp: (prop: string, value: unknown) => void;
}) {
  const fill = active?.fill ?? "#2563eb";
  const stroke = active?.stroke ?? "transparent";
  const strokeWidth = active?.strokeWidth ?? 0;
  const opacity = active?.opacity ?? 1;
  const rx = active?.rx ?? 0;

  return (
    <>
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Shape
      </p>
      <div className="flex items-center gap-1">
        <label className="text-[10px] text-muted-foreground">Fill</label>
        <input
          type="color"
          value={typeof fill === "string" ? fill : "#2563eb"}
          onChange={(e) => applyProp("fill", e.target.value)}
          className="h-7 w-full rounded border"
        />
      </div>
      <div className="flex items-center gap-1">
        <label className="text-[10px] text-muted-foreground">Stroke</label>
        <input
          type="color"
          value={typeof stroke === "string" && stroke !== "transparent" ? stroke : "#000000"}
          onChange={(e) => applyProp("stroke", e.target.value)}
          className="h-7 w-full rounded border"
        />
      </div>
      <div className="flex items-center gap-1">
        <label className="text-[10px] text-muted-foreground">Width</label>
        <input
          type="number"
          value={strokeWidth}
          min={0}
          max={20}
          onChange={(e) => applyProp("strokeWidth", parseInt(e.target.value, 10) || 0)}
          className="w-14 rounded border px-2 py-1 text-xs"
        />
      </div>
      <div className="flex items-center gap-1">
        <label className="text-[10px] text-muted-foreground">Opacity</label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={opacity}
          onChange={(e) => applyProp("opacity", parseFloat(e.target.value))}
          className="w-full"
        />
        <span className="text-[10px]">{Math.round(opacity * 100)}%</span>
      </div>
      {active?.type === "rect" && (
        <div className="flex items-center gap-1">
          <label className="text-[10px] text-muted-foreground">Radius</label>
          <input
            type="number"
            value={rx}
            min={0}
            max={50}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10) || 0;
              applyProp("rx", v);
              applyProp("ry", v);
            }}
            className="w-14 rounded border px-2 py-1 text-xs"
          />
        </div>
      )}
    </>
  );
}

function HorizontalRuler({ length, scale, totalMm }: { length: number; scale: number; totalMm: number }) {
  const ticks = useMemo(() => generateRulerTicks(scale, totalMm, "horizontal", length), [scale, totalMm, length]);
  return (
    <svg width={length} height={RULER_SIZE} style={{ display: "block", background: "#f8f8f8", borderBottom: "1px solid #d4d4d4", overflow: "visible" }}>
      {ticks}
    </svg>
  );
}

function VerticalRuler({ length, scale, totalMm }: { length: number; scale: number; totalMm: number }) {
  const ticks = useMemo(() => generateRulerTicks(scale, totalMm, "vertical", length), [scale, totalMm, length]);
  return (
    <svg width={RULER_SIZE} height={length} style={{ display: "block", background: "#f8f8f8", overflow: "visible" }}>
      {ticks}
    </svg>
  );
}

function generateRulerTicks(scale: number, totalMm: number, dir: "horizontal" | "vertical", length: number) {
  const pxPerMm = scale;
  let major = 50, minor = 10;
  if (pxPerMm * 10 >= 40) { major = 10; minor = 5; }
  else if (pxPerMm * 10 >= 20) { major = 10; minor = 5; }
  else if (pxPerMm * 10 >= 8) { major = 50; minor = 10; }

  const micro = minor < 10 && pxPerMm * 5 >= 8 ? 1 : minor;
  const tickSize = (t: number) => t >= major ? 14 : t >= minor ? 10 : 5;
  const elements: React.ReactNode[] = [];
  const seenLabels = new Set<number>();

  for (let mm = 0; mm <= totalMm; mm += micro) {
    const pos = mm * pxPerMm;
    if (pos > length + 10) break;
    const tLen = tickSize(mm);
    const isMajor = mm % major === 0;
    if (!isMajor && mm % minor !== 0 && micro >= 5) continue;

    if (dir === "horizontal") {
      elements.push(
        <line key={`h-${mm}`} x1={pos} y1={RULER_SIZE - 1} x2={pos} y2={RULER_SIZE - 1 - tLen} stroke="#888" strokeWidth={1} />
      );
      if (isMajor && !seenLabels.has(mm)) {
        seenLabels.add(mm);
        elements.push(
          <text key={`h-${mm}-l`} x={pos + 2} y={RULER_SIZE - 4} fontSize={9} fill="#555" fontFamily="sans-serif">
            {mm}
          </text>
        );
      }
    } else {
      elements.push(
        <line key={`v-${mm}`} x1={RULER_SIZE - 1} y1={pos} x2={RULER_SIZE - 1 - tLen} y2={pos} stroke="#888" strokeWidth={1} />
      );
      if (isMajor && !seenLabels.has(mm)) {
        seenLabels.add(mm);
        elements.push(
          <text key={`v-${mm}-l`} x={RULER_SIZE - 4} y={pos + 3} fontSize={9} fill="#555" fontFamily="sans-serif" textAnchor="end">
            {mm}
          </text>
        );
      }
    }
  }
  return elements;
}
function ToolButton({
  label,
  onClick,
  variant,
  disabled,
}: {
  label: string;
  onClick: () => void;
  variant?: "default" | "danger" | "primary";
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-md px-3 py-1.5 text-xs font-medium text-left transition-colors ${
        variant === "danger"
          ? "text-red-600 hover:bg-red-50 disabled:text-red-300"
          : variant === "primary"
          ? "bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
          : "hover:bg-muted disabled:text-muted-foreground disabled:hover:bg-transparent"
      }`}
    >
      {label}
    </button>
  );
}
