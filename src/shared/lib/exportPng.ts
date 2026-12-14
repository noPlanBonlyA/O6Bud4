"use client";
import { toPng } from "html-to-image";

/** Экспорт DOM-узла в PNG заданного размера (по умолчанию 1080×1920 для сторис) */
export async function exportNodePng(node: HTMLElement, filename: string, width = 1080, height = 1920) {
  const url = await toPng(node, {
    canvasWidth: width,
    canvasHeight: height,
    pixelRatio: 1,
    cacheBust: true,
  });
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  return url;
}
