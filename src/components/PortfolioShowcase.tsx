"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defaultHubConfig, type HubConfig } from "@/data/hubConfig";
import {
  IsometricGridBackground,
  type WheelExclusionEllipse,
} from "./IsometricGridBackground";
import {
  HUB_CX,
  HUB_CY,
  HUB_RX,
  HUB_RY,
  HUB_VIEWBOX_H,
  HUB_VIEWBOX_W,
  IsometricHub,
  type SelectedItem,
} from "./IsometricHub";
import { NodeDetailPopover } from "./NodeDetailPopover";
import styles from "./PortfolioShowcase.module.css";

interface PortfolioShowcaseProps {
  config?: HubConfig;
}

export function PortfolioShowcase({
  config = defaultHubConfig,
}: PortfolioShowcaseProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Compute exact pixel-space ellipse of the foreground wheel inside canvasArea
  const { exclusion, canvasDims } = useMemo(() => {
    const w = stageSize.width;
    const h = stageSize.height;
    if (w <= 0 || h <= 0) {
      return {
        canvasDims: { width: 0, height: 0 },
        exclusion: { cx: 0, cy: 0, rx: 0, ry: 0 } as WheelExclusionEllipse,
      };
    }

    const isNarrow = w <= 760;
    const padX = isNarrow ? 12 : 32;
    const padTop = isNarrow ? 76 : 20;
    const padBottom = isNarrow ? 28 : 20;

    const innerW = Math.max(100, w - padX);
    const innerH = Math.max(100, h - padTop - padBottom);

    const svgW = Math.min(innerW, 1140);
    const svgH = Math.min(innerH, 740);
    const scale = Math.min(svgW / HUB_VIEWBOX_W, svgH / HUB_VIEWBOX_H);

    return {
      canvasDims: { width: w, height: h },
      exclusion: {
        cx: w / 2 + (HUB_CX - HUB_VIEWBOX_W / 2) * scale,
        cy: padTop + innerH / 2 + (HUB_CY - HUB_VIEWBOX_H / 2) * scale,
        rx: HUB_RX * scale,
        ry: HUB_RY * scale,
      },
    };
  }, [stageSize]);

  const stepNode = useCallback(
    (direction: -1 | 1) => {
      const nodes = config.nodes;
      if (nodes.length === 0) return;

      const currentIdx =
        selectedItem?.kind === "node"
          ? nodes.findIndex((n) => n.id === selectedItem.node.id)
          : -1;
      const nextIdx =
        currentIdx === -1
          ? direction === 1
            ? 0
            : nodes.length - 1
          : (currentIdx + direction + nodes.length) % nodes.length;

      const nextNode = nodes[nextIdx];
      const sector =
        config.sectors.find((s) => s.id === nextNode.sectorId) ?? config.sectors[0];
      setSelectedItem({ kind: "node", node: nextNode, sector });
    },
    [config.nodes, config.sectors, selectedItem]
  );

  // Keyboard shortcuts: Escape closes popover, ArrowLeft/Right cycles nodes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedItem(null);
      } else if (selectedItem?.kind === "node" && e.key === "ArrowLeft") {
        e.preventDefault();
        stepNode(-1);
      } else if (selectedItem?.kind === "node" && e.key === "ArrowRight") {
        e.preventDefault();
        stepNode(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem, stepNode]);

  return (
    <main
      ref={stageRef}
      className={styles.stage}
      onClick={() => {
        if (selectedItem) setSelectedItem(null);
      }}
    >
      <header className={styles.headerOverlay}>
        <h1 className={styles.title}>{config.showcaseTitle}</h1>
        <p className={styles.subtitle}>{config.showcaseSubtitle}</p>
        {stageSize.width > 0 && stageSize.width <= 760 && (
          <p className={styles.hintBar}>
            Hover tiles · Tap any node, ring pill, or core
          </p>
        )}
      </header>

      {stageSize.width > 760 && (
        <p className={styles.hintBar}>
          Hover tiles · Click any node, ring pill, or core to inspect
        </p>
      )}

      <IsometricGridBackground
        width={canvasDims.width}
        height={canvasDims.height}
        exclusion={exclusion}
      />

      <div className={styles.canvasArea}>
        <IsometricHub
          config={config}
          selectedItem={selectedItem}
          onSelect={(item) =>
            setSelectedItem((prev) => {
              if (!item) return null;
              if (
                prev?.kind === "node" &&
                item.kind === "node" &&
                prev.node.id === item.node.id
              ) {
                return null;
              }
              if (
                prev?.kind === "protocol" &&
                item.kind === "protocol" &&
                prev.protocol.id === item.protocol.id
              ) {
                return null;
              }
              if (prev?.kind === "center" && item.kind === "center") {
                return null;
              }
              return item;
            })
          }
        />
      </div>

      {selectedItem && (
        <NodeDetailPopover
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onStepNode={selectedItem.kind === "node" ? stepNode : undefined}
        />
      )}
    </main>
  );
}
