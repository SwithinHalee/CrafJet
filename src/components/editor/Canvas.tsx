"use client";

import { useEffect, useRef, useCallback } from "react";
import { Canvas as FabricCanvas, Rect, FabricText, Circle, FabricImage, FabricObject } from "fabric";
import { useCanvasStore } from "@/stores/canvas-store";

interface CanvasWrapperProps {
  width: number;
  height: number;
  unit: string;
  onDesignSave?: (json: Record<string, unknown>, dataUrl: string) => void;
}

export function CanvasWrapper({ width, height, onDesignSave }: CanvasWrapperProps) {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const { setCanvasJson, selectElement } = useCanvasStore();

  const PPI = 300;
  const maxDisplaySize = 600;
  const scale = Math.min(maxDisplaySize / width, maxDisplaySize / height, 1);
  const displayWidth = Math.round(width * scale);
  const displayHeight = Math.round(height * scale);
  const canvasWidth = Math.round(width * (PPI / 25.4));
  const canvasHeight = Math.round(height * (PPI / 25.4));

  const getSelectedId = (obj: FabricObject) => {
    return (obj as unknown as Record<string, unknown>).customId as string | null
      || obj.get("id") as string
      || null;
  };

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

    canvas.on("selection:created", (e) => {
      if (e.selected?.[0]) {
        selectElement(getSelectedId(e.selected[0]));
      }
    });

    canvas.on("selection:updated", (e) => {
      if (e.selected?.[0]) {
        selectElement(getSelectedId(e.selected[0]));
      }
    });

    canvas.on("selection:cleared", () => {
      selectElement(null);
    });

    canvas.on("object:modified", () => {
      setCanvasJson(canvas.toJSON() as Record<string, unknown>);
    });

    fabricRef.current = canvas;

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
    }, [canvasWidth, canvasHeight, setCanvasJson, selectElement]);

  const addText = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const text = new FabricText("Double click to edit", {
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
  }, []);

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
  }, []);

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
  }, []);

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
        FabricImage.fromURL(imgUrl).then((img) => {
          img.set({ left: 100, top: 100 });
          (img as unknown as Record<string, unknown>).customId = `img-${Date.now()}`;
          const maxDim = 300;
          if (img.width! > maxDim || img.height! > maxDim) {
            img.scaleToWidth(Math.min(img.width!, maxDim));
          }
          c.add(img);
          c.setActiveObject(img);
          c.renderAll();
        });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }, []);

  const deleteSelected = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const active = c.getActiveObject();
    if (!active) return;
    if (active.type === "activeSelection") {
      const selection = active as unknown as { _objects: FabricObject[] };
      selection._objects.forEach((obj) => c.remove(obj));
    } else {
      c.remove(active);
    }
    c.discardActiveObject();
    c.renderAll();
    selectElement(null);
  }, [selectElement]);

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

  const saveDesign = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const json = c.toJSON();
    const dataUrl = c.toDataURL({ multiplier: 2, format: "png" });
    setCanvasJson(json as Record<string, unknown>);
    const link = document.createElement("a");
    link.download = "craftjet-design.png";
    link.href = dataUrl;
    link.click();
  }, [setCanvasJson]);

  const saveDesignJson = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    const json = c.toJSON();
    setCanvasJson(json as Record<string, unknown>);
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = "craftjet-design.json";
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [setCanvasJson]);

  return (
    <div className="flex flex-1 gap-4 p-4">
      <div className="flex flex-col gap-2">
        <ToolButton label="Text" onClick={addText} />
        <ToolButton label="Rect" onClick={addRect} />
        <ToolButton label="Circle" onClick={addCircleShape} />
        <ToolButton label="Image" onClick={addImage} />
        <div className="border-t pt-2 mt-2">
          <ToolButton label="↑ Bring" onClick={bringForward} />
          <ToolButton label="↓ Send" onClick={sendBackward} />
        </div>
        <div className="border-t pt-2 mt-2">
          <ToolButton label="Delete" onClick={deleteSelected} variant="danger" />
        </div>
        <div className="border-t pt-2 mt-2">
          <ToolButton label="Save & Add to Cart" onClick={() => {
            const c = fabricRef.current;
            if (!c) return;
            const json = c.toJSON() as Record<string, unknown>;
            const dataUrl = c.toDataURL({ multiplier: 2, format: "png" });
            setCanvasJson(json);
            onDesignSave?.(json, dataUrl);
          }} variant="primary" />
        </div>
        <div className="border-t pt-2 mt-2">
          <ToolButton label="Export PNG" onClick={saveDesign} />
          <ToolButton label="Export JSON" onClick={saveDesignJson} />
        </div>
      </div>

      <div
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

function ToolButton({
  label,
  onClick,
  variant,
}: {
  label: string;
  onClick: () => void;
  variant?: "default" | "danger" | "primary";
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-md px-3 py-2 text-xs font-medium text-left transition-colors ${
        variant === "danger"
          ? "text-red-600 hover:bg-red-50"
          : variant === "primary"
          ? "bg-primary text-primary-foreground hover:opacity-90"
          : "hover:bg-muted"
      }`}
    >
      {label}
    </button>
  );
}
