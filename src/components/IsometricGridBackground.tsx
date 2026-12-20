"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./IsometricGridBackground.module.css";

export interface WheelExclusionEllipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

interface IsometricGridBackgroundProps {
  width: number;
  height: number;
  exclusion: WheelExclusionEllipse;
}

interface GridTile {
  key: string;
  x: number;
  y: number;
  isPermanent: boolean;
}

const ISO_Y = 0.562;

/**
 * Dedicated background layer (z-index: 1) rendering the isometric diamond lattice
 * and interactive 3D tiles strictly underneath the central wheel.
 * Cells intersecting the central wheel's exclusion ellipse are omitted so background
 * tiles never overlap or clip into the hub sectors.
 */
export function IsometricGridBackground({
  width,
  height,
  exclusion,
}: IsometricGridBackgroundProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [lingeringKeys, setLingeringKeys] = useState<Record<string, boolean>>({});
  const timersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  // Scale lattice cleanly on smaller viewports while keeping desktop proportions crisp
  const scale = useMemo(() => {
    if (width <= 0 || height <= 0) return 1;
    const minRef = Math.min(width / 1440, height / 820);
    return Math.max(0.62, Math.min(1.12, minRef));
  }, [width, height]);

  const gX = 88 * scale;
  const gY = gX * ISO_Y;
  const tileHalfSide = 40 * scale;
  const tileRadius = 11 * scale;
  const bevelDepth = 8.5 * scale;

  const { tiles, gridLines } = useMemo(() => {
    if (width <= 0 || height <= 0) {
      return { tiles: [] as GridTile[], gridLines: [] as { x1: number; y1: number; x2: number; y2: number; id: string }[] };
    }

    const cx = exclusion.cx || width / 2;
    const cy = exclusion.cy || height / 2;

    // Determine range of isometric indices (u, v) covering the entire viewport
    const maxSpanX = Math.max(cx, width - cx) + gX * 2;
    const maxSpanY = Math.max(cy, height - cy) + gY * 2;
    const maxU = Math.ceil(maxSpanX / gX + maxSpanY / gY) + 2;

    const generatedTiles: GridTile[] = [];
    // Margin around the wheel exclusion ellipse so even lifted tiles stay clear of sectors
    const padRx = exclusion.rx + tileHalfSide * 1.35 + 14 * scale;
    const padRy = exclusion.ry + tileHalfSide * 1.35 * ISO_Y + 14 * scale;

    for (let u = -maxU; u <= maxU; u++) {
      for (let v = -maxU; v <= maxU; v++) {
        // Staggered checkerboard positions:
        // (u even, v even) -> permanent resting tiles
        // (u odd, v odd)   -> interactive hover-revealed hidden tiles
        const bothEven = Math.abs(u) % 2 === 0 && Math.abs(v) % 2 === 0;
        const bothOdd = Math.abs(u) % 2 === 1 && Math.abs(v) % 2 === 1;
        if (!bothEven && !bothOdd) continue;

        const px = cx + (u - v) * gX;
        const py = cy + (u + v) * gY;

        if (
          px < -tileHalfSide * 2 ||
          px > width + tileHalfSide * 2 ||
          py < -tileHalfSide * 2 ||
          py > height + tileHalfSide * 2
        ) {
          continue;
        }

        // Exclude tiles inside the wheel's footprint so none ever overlap the foreground hub
        const nx = (px - exclusion.cx) / padRx;
        const ny = (py - exclusion.cy) / padRy;
        if (nx * nx + ny * ny <= 1) {
          continue;
        }

        generatedTiles.push({
          key: `${u}:${v}`,
          x: px,
          y: py,
          isPermanent: bothEven,
        });
      }
    }

    // Subtle hairline isometric grid lines aligned with lattice intersections
    const lines: { x1: number; y1: number; x2: number; y2: number; id: string }[] = [];
    const extent = maxU * 2;
    for (let k = -maxU; k <= maxU; k++) {
      // Family 1: u = k, v varies
      lines.push({
        id: `u-${k}`,
        x1: cx + (k + extent) * gX,
        y1: cy + (k - extent) * gY,
        x2: cx + (k - extent) * gX,
        y2: cy + (k + extent) * gY,
      });
      // Family 2: v = k, u varies
      lines.push({
        id: `v-${k}`,
        x1: cx + (-extent - k) * gX,
        y1: cy + (-extent + k) * gY,
        x2: cx + (extent - k) * gX,
        y2: cy + (extent + k) * gY,
      });
    }

    return { tiles: generatedTiles, gridLines: lines };
  }, [width, height, exclusion, gX, gY, tileHalfSide, scale]);

  const handleTileEnter = (key: string) => {
    const existing = timersRef.current.get(key);
    if (existing) {
      window.clearTimeout(existing);
      timersRef.current.delete(key);
    }
    setHoveredKey(key);
    setLingeringKeys((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const handleTileLeave = (key: string) => {
    setHoveredKey((prev) => (prev === key ? null : prev));
    const existing = timersRef.current.get(key);
    if (existing) window.clearTimeout(existing);

    const timerId = window.setTimeout(() => {
      setLingeringKeys((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
      timersRef.current.delete(key);
    }, 340);

    timersRef.current.set(key, timerId);
  };

  if (width <= 0 || height <= 0) {
    return <div className={styles.gridLayer} aria-hidden="true" />;
  }

  return (
    <div className={styles.gridLayer} aria-hidden="true">
      <svg
        className={styles.gridSvg}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
      >
        {/* Subtle isometric lattice hairlines */}
        <g stroke="#e2e2e2" strokeWidth="1" fill="none">
          {gridLines.map((line) => (
            <line
              key={line.id}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
            />
          ))}
        </g>

        {/* Isometric tiles sorted naturally top-to-bottom within background layer */}
        {tiles.map((tile) => {
          const isHovered = hoveredKey === tile.key;
          const isVisible = tile.isPermanent || isHovered || !!lingeringKeys[tile.key];

          const groupClass = tile.isPermanent
            ? isHovered
              ? `${styles.tileGroup} ${styles.tilePermanentHovered}`
              : `${styles.tileGroup} ${styles.tilePermanent}`
            : isVisible
              ? `${styles.tileGroup} ${styles.tileHiddenVisible}`
              : `${styles.tileGroup} ${styles.tileHiddenRest}`;

          return (
            <g key={tile.key} transform={`translate(${tile.x}, ${tile.y})`}>
              {/* Soft grounded shadow */}
              <g
                className={styles.tileShadow}
                style={{
                  opacity: tile.isPermanent ? (isHovered ? 0.1 : 0.055) : isVisible ? 0.09 : 0,
                  transform: isHovered ? "translateY(13px) scale(0.95)" : "translateY(11px) scale(1)",
                }}
              >
                <rect
                  x={-tileHalfSide}
                  y={-tileHalfSide}
                  width={tileHalfSide * 2}
                  height={tileHalfSide * 2}
                  rx={tileRadius}
                  fill="#000000"
                  transform={`scale(1, ${ISO_Y}) rotate(45)`}
                />
              </g>

              {/* 3D tile extrusion + crisp top face */}
              <g className={groupClass}>
                {[1, 0.75, 0.5, 0.25].map((step, idx) => (
                  <rect
                    key={idx}
                    x={-tileHalfSide}
                    y={-tileHalfSide}
                    width={tileHalfSide * 2}
                    height={tileHalfSide * 2}
                    rx={tileRadius}
                    fill="#cacaca"
                    transform={`translate(0, ${bevelDepth * step}) scale(1, ${ISO_Y}) rotate(45)`}
                  />
                ))}
                <rect
                  x={-tileHalfSide}
                  y={-tileHalfSide}
                  width={tileHalfSide * 2}
                  height={tileHalfSide * 2}
                  rx={tileRadius}
                  fill="#f5f5f5"
                  stroke="#e3e3e3"
                  strokeWidth="1.2"
                  transform={`scale(1, ${ISO_Y}) rotate(45)`}
                />
              </g>

              {/* Generous isometric diamond hit area for smooth hover responsiveness */}
              <polygon
                className={styles.hitCell}
                points={`0,${-gY * 0.95} ${gX * 0.95},0 0,${gY * 0.95} ${-gX * 0.95},0`}
                onMouseEnter={() => handleTileEnter(tile.key)}
                onMouseLeave={() => handleTileLeave(tile.key)}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
