"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import {
  Canvas as FabricCanvas,
  Rect,
  IText,
  Circle,
  FabricImage,
  FabricObject,
} from "fabric";
import { useCanvasStore } from "@/stores/canvas-store";

interface CanvasWrapperProps {
  width: number;
  height: number;
  unit: string;
  onDesignSave?: (json: Record<string, unknown>, dataUrl: string) => void;
  initialJson?: Record<string, unknown> | null;
}

const PPI = 300;

export function CanvasWrapper({ width, height, unit, onDesignSave, initialJson }: CanvasWrapperProps) {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const [activeType, setActiveType] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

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

  const canvasWidth = Math.round(effW * (PPI / 25.4));
  const canvasHeight = Math.round(effH * (PPI / 25.4));

  const dimsRef = useRef({ width: effW, height: effH, unit: effUnit });
  dimsRef.current = { width: effW, height: effH, unit: effUnit };

  const baseScale = containerSize.width > 0 && containerSize.height > 0
    ? Math.min(
        (containerSize.width - 48) / effW,
        (containerSize.height - 48) / effH,
        3
      )
    : 0;
  const displayWidth = Math.round(width * Math.max(baseScale, 0.1) * zoom);
  const displayHeight = Math.round(height * Math.max(baseScale, 0.1) * zoom);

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
    const el = canvasWrapperRef.current;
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
      const json = canvas.toJSON() as Record<string, unknown>;
      (json as Record<string, unknown>)._canvasInfo = { ...dimsRef.current };
      setCanvasJson(json);
      pushUndo(json);
      updateActiveType();
    });

    fabricRef.current = canvas;

    if (initialJson && Object.keys(initialJson).length > 0) {
      canvas.loadFromJSON(initialJson as unknown as Record<string, unknown>).then(() => {
        canvas.renderAll();
        setCanvasJson(initialJson);
      });
    }

    return () => {
      canvas.dispose();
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

  const captureUndo = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const json = c.toJSON() as Record<string, unknown>;
    (json as Record<string, unknown>)._canvasInfo = { ...dimsRef.current };
    setCanvasJson(json);
    pushUndo(json);
  }, [setCanvasJson, pushUndo]);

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
          .catch(() => {});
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
    }
    c.loadFromJSON(json as unknown as Record<string, unknown>).then(() => {
      c.renderAll();
      setCanvasJson(json);
      updateActiveType();
    });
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
          const newBW = Math.round(info.width * (PPI / 25.4));
          const newBH = Math.round(info.height * (PPI / 25.4));
          c.setDimensions({ width: newBW, height: newBH }, { backstoreOnly: true });
        }
        c.loadFromJSON(undoJson).then(() => {
          c.renderAll();
          setCanvasJson(undoJson);
          pushUndo(undoJson);
        });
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
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Tools
        </p>
        <ToolButton label="Text" onClick={addText} />
        <ToolButton label="Rectangle" onClick={addRect} />
        <ToolButton label="Circle" onClick={addCircleShape} />
        <ToolButton label="Image" onClick={addImage} />

        <div className="my-2 border-t" />
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Arrange
        </p>
        <ToolButton label="↑ Bring Forward" onClick={bringForward} />
        <ToolButton label="↓ Send Backward" onClick={sendBackward} />
        <ToolButton label="Delete" onClick={deleteSelected} variant="danger" />

        <div className="my-2 border-t" />
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Zoom
        </p>
        <div className="flex gap-1">
          <ToolButton label="−" onClick={zoomOut} />
          <ToolButton label={`${Math.round(zoom * 100)}%`} onClick={zoomReset} />
          <ToolButton label="+" onClick={zoomIn} />
        </div>

        <div className="my-2 border-t" />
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
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          History
        </p>
        <ToolButton label="↩ Undo" onClick={handleUndo} disabled={!canUndo} />
        <ToolButton label="↪ Redo" onClick={handleRedo} disabled={!canRedo} />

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
      </div>

      <div
        ref={canvasWrapperRef}
        className="flex flex-1 items-center justify-center overflow-auto bg-zinc-100"
        style={{ minHeight: 0 }}
      >
        <div
          style={{
            width: displayWidth,
            height: displayHeight,
            boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
          }}
        >
          <canvas ref={canvasElRef} />
        </div>
      </div>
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
