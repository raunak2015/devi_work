"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type {
  CenterHubConfig,
  HubConfig,
  HubNodeConfig,
  ProtocolConfig,
  SectorConfig,
} from "@/data/hubConfig";
import { BrandIcon } from "./BrandIcons";
import styles from "./IsometricHub.module.css";

export type SelectedItem =
  | { kind: "node"; node: HubNodeConfig; sector: SectorConfig }
  | { kind: "protocol"; protocol: ProtocolConfig }
  | { kind: "sector"; sector: SectorConfig; nodes: HubNodeConfig[] }
  | { kind: "center"; centerHub: CenterHubConfig };

interface IsometricHubProps {
  config: HubConfig;
  selectedItem: SelectedItem | null;
  onSelect: (item: SelectedItem | null) => void;
}

export const HUB_VIEWBOX_W = 1000;
export const HUB_VIEWBOX_H = 640;
export const HUB_CX = 500;
export const HUB_CY = 325;
export const HUB_RX = 436;
export const HUB_ISO_Y = 0.562;
export const HUB_RY = HUB_RX * HUB_ISO_Y;

const SECTOR_INNER_R = 156;
const SECTOR_OUTER_R = 428;
const CHANNEL_HALF_GAP = 9.5;
const CORNER_R = 14;
const PEDESTAL_OUTER_R = 72;
const PROTOCOL_ORBIT_R = 114;
const NODE_ORBIT_R = 280;

interface ComputedSector {
  sector: SectorConfig;
  startDeg: number;
  endDeg: number;
  midDeg: number;
  path: string;
  labelArcPath: string;
  isBottomHalf: boolean;
  nodes: {
    node: HubNodeConfig;
    angleDeg: number;
    x: number;
    y: number;
    anchorX: number;
    anchorY: number;
  }[];
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function isoPoint(x: number, y: number): [number, number] {
  return [HUB_CX + x, HUB_CY + y * HUB_ISO_Y];
}

function fmt(n: number): string {
  return n.toFixed(2);
}

/**
 * Generates an annular wedge in isometric projection with uniform parallel channel
 * dividers and smooth rounded corners at all 4 vertices.
 */
function buildSectorPath(startDeg: number, endDeg: number): string {
  const sRad = degToRad(startDeg);
  const eRad = degToRad(endDeg);

  // Unit radial vectors and inward normals for parallel divider walls
  const uS = { x: Math.cos(sRad), y: Math.sin(sRad) };
  const nS = { x: -Math.sin(sRad), y: Math.cos(sRad) };

  const uE = { x: Math.cos(eRad), y: Math.sin(eRad) };
  const nE = { x: Math.sin(eRad), y: -Math.cos(eRad) };

  const rInSide = Math.sqrt(SECTOR_INNER_R * SECTOR_INNER_R - CHANNEL_HALF_GAP * CHANNEL_HALF_GAP);
  const rOutSide = Math.sqrt(SECTOR_OUTER_R * SECTOR_OUTER_R - CHANNEL_HALF_GAP * CHANNEL_HALF_GAP);

  // Exact vertices before corner rounding
  const vInStart = {
    x: uS.x * rInSide + nS.x * CHANNEL_HALF_GAP,
    y: uS.y * rInSide + nS.y * CHANNEL_HALF_GAP,
  };
  const vOutStart = {
    x: uS.x * rOutSide + nS.x * CHANNEL_HALF_GAP,
    y: uS.y * rOutSide + nS.y * CHANNEL_HALF_GAP,
  };
  const vOutEnd = {
    x: uE.x * rOutSide + nE.x * CHANNEL_HALF_GAP,
    y: uE.y * rOutSide + nE.y * CHANNEL_HALF_GAP,
  };
  const vInEnd = {
    x: uE.x * rInSide + nE.x * CHANNEL_HALF_GAP,
    y: uE.y * rInSide + nE.y * CHANNEL_HALF_GAP,
  };

  // Trimmed points along the radial walls
  const pInStartAfter = {
    x: uS.x * (rInSide + CORNER_R) + nS.x * CHANNEL_HALF_GAP,
    y: uS.y * (rInSide + CORNER_R) + nS.y * CHANNEL_HALF_GAP,
  };
  const pOutStartBefore = {
    x: uS.x * (rOutSide - CORNER_R) + nS.x * CHANNEL_HALF_GAP,
    y: uS.y * (rOutSide - CORNER_R) + nS.y * CHANNEL_HALF_GAP,
  };
  const pOutEndAfter = {
    x: uE.x * (rOutSide - CORNER_R) + nE.x * CHANNEL_HALF_GAP,
    y: uE.y * (rOutSide - CORNER_R) + nE.y * CHANNEL_HALF_GAP,
  };
  const pInEndBefore = {
    x: uE.x * (rInSide + CORNER_R) + nE.x * CHANNEL_HALF_GAP,
    y: uE.y * (rInSide + CORNER_R) + nE.y * CHANNEL_HALF_GAP,
  };

  // Trimmed points on the inner & outer circular arcs
  const outArcOff = radToDeg(Math.asin(Math.min(0.95, (CHANNEL_HALF_GAP + CORNER_R) / SECTOR_OUTER_R)));
  const inArcOff = radToDeg(Math.asin(Math.min(0.95, (CHANNEL_HALF_GAP + CORNER_R) / SECTOR_INNER_R)));

  const aOutStart = degToRad(startDeg + outArcOff);
  const aOutEnd = degToRad(endDeg - outArcOff);
  const aInEnd = degToRad(endDeg - inArcOff);
  const aInStart = degToRad(startDeg + inArcOff);

  const pOutStartAfter = {
    x: SECTOR_OUTER_R * Math.cos(aOutStart),
    y: SECTOR_OUTER_R * Math.sin(aOutStart),
  };
  const pOutEndBefore = {
    x: SECTOR_OUTER_R * Math.cos(aOutEnd),
    y: SECTOR_OUTER_R * Math.sin(aOutEnd),
  };
  const pInEndAfter = {
    x: SECTOR_INNER_R * Math.cos(aInEnd),
    y: SECTOR_INNER_R * Math.sin(aInEnd),
  };
  const pInStartBefore = {
    x: SECTOR_INNER_R * Math.cos(aInStart),
    y: SECTOR_INNER_R * Math.sin(aInStart),
  };

  const largeArcOut = endDeg - startDeg - 2 * outArcOff > 180 ? 1 : 0;
  const largeArcIn = endDeg - startDeg - 2 * inArcOff > 180 ? 1 : 0;

  const [s1x, s1y] = isoPoint(pInStartAfter.x, pInStartAfter.y);
  const [s2x, s2y] = isoPoint(pOutStartBefore.x, pOutStartBefore.y);
  const [voSx, voSy] = isoPoint(vOutStart.x, vOutStart.y);
  const [s3x, s3y] = isoPoint(pOutStartAfter.x, pOutStartAfter.y);
  const [e1x, e1y] = isoPoint(pOutEndBefore.x, pOutEndBefore.y);
  const [voEx, voEy] = isoPoint(vOutEnd.x, vOutEnd.y);
  const [e2x, e2y] = isoPoint(pOutEndAfter.x, pOutEndAfter.y);
  const [e3x, e3y] = isoPoint(pInEndBefore.x, pInEndBefore.y);
  const [viEx, viEy] = isoPoint(vInEnd.x, vInEnd.y);
  const [e4x, e4y] = isoPoint(pInEndAfter.x, pInEndAfter.y);
  const [s4x, s4y] = isoPoint(pInStartBefore.x, pInStartBefore.y);
  const [viSx, viSy] = isoPoint(vInStart.x, vInStart.y);

  const rxOut = fmt(SECTOR_OUTER_R);
  const ryOut = fmt(SECTOR_OUTER_R * HUB_ISO_Y);
  const rxIn = fmt(SECTOR_INNER_R);
  const ryIn = fmt(SECTOR_INNER_R * HUB_ISO_Y);

  return [
    `M ${fmt(s1x)} ${fmt(s1y)}`,
    `L ${fmt(s2x)} ${fmt(s2y)}`,
    `Q ${fmt(voSx)} ${fmt(voSy)} ${fmt(s3x)} ${fmt(s3y)}`,
    `A ${rxOut} ${ryOut} 0 ${largeArcOut} 1 ${fmt(e1x)} ${fmt(e1y)}`,
    `Q ${fmt(voEx)} ${fmt(voEy)} ${fmt(e2x)} ${fmt(e2y)}`,
    `L ${fmt(e3x)} ${fmt(e3y)}`,
    `Q ${fmt(viEx)} ${fmt(viEy)} ${fmt(e4x)} ${fmt(e4y)}`,
    `A ${rxIn} ${ryIn} 0 ${largeArcIn} 0 ${fmt(s4x)} ${fmt(s4y)}`,
    `Q ${fmt(viSx)} ${fmt(viSy)} ${fmt(s1x)} ${fmt(s1y)}`,
    "Z",
  ].join(" ");
}

function buildLabelArcPath(startDeg: number, endDeg: number, isBottomHalf: boolean): string {
  const rLabel = isBottomHalf ? 407 : 403;
  const pad = 12;
  const a0 = degToRad(startDeg + pad);
  const a1 = degToRad(endDeg - pad);
  const rx = fmt(rLabel);
  const ry = fmt(rLabel * HUB_ISO_Y);

  if (!isBottomHalf) {
    // Top arc: draw clockwise so text reads left-to-right
    const [x0, y0] = isoPoint(rLabel * Math.cos(a0), rLabel * Math.sin(a0));
    const [x1, y1] = isoPoint(rLabel * Math.cos(a1), rLabel * Math.sin(a1));
    const largeArc = endDeg - startDeg - 2 * pad > 180 ? 1 : 0;
    return `M ${fmt(x0)} ${fmt(y0)} A ${rx} ${ry} 0 ${largeArc} 1 ${fmt(x1)} ${fmt(y1)}`;
  }

  // Bottom arc: draw counter-clockwise so text remains upright left-to-right
  const [x1, y1] = isoPoint(rLabel * Math.cos(a1), rLabel * Math.sin(a1));
  const [x0, y0] = isoPoint(rLabel * Math.cos(a0), rLabel * Math.sin(a0));
  const largeArc = endDeg - startDeg - 2 * pad > 180 ? 1 : 0;
  return `M ${fmt(x1)} ${fmt(y1)} A ${rx} ${ry} 0 ${largeArc} 0 ${fmt(x0)} ${fmt(y0)}`;
}

export function IsometricHub({ config, selectedItem, onSelect }: IsometricHubProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pupilRef = useRef<SVGGElement | null>(null);
  const protocolRefs = useRef<(SVGGElement | null)[]>([]);
  const ringPausedRef = useRef(false);

  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredProtocolId, setHoveredProtocolId] = useState<string | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);

  // Compute proportional sector spans & node positions from config
  const computedSectors = useMemo<ComputedSector[]>(() => {
    const sectors = config.sectors;
    const totalNodes = Math.max(
      1,
      sectors.reduce((acc, sec) => {
        const count = config.nodes.filter((n) => n.sectorId === sec.id).length;
        return acc + Math.max(1, count);
      }, 0)
    );

    // Anchor first sector (AGENTS) centered at 270° (top) so bottom divider lands cleanly around 90°
    const firstSector = sectors[0];
    const firstCount = Math.max(1, config.nodes.filter((n) => n.sectorId === firstSector?.id).length);
    const firstSpan = (firstCount / totalNodes) * 360;
    let cursorDeg = 270 - firstSpan / 2;

    // Order sectors clockwise starting from top sector -> right sector -> bottom-left sector
    // Keep config order: [0]=top (AGENTS), [1]=bottom-left (SCM), [2]=bottom-right (PRODUCTIVITY)
    // Clockwise around 270°: [0] AGENTS, then [2] PRODUCTIVITY, then [1] SCM
    const clockwiseIndices =
      sectors.length === 3 ? [0, 2, 1] : sectors.map((_, idx) => idx);

    const results: ComputedSector[] = [];

    for (const idx of clockwiseIndices) {
      const sector = sectors[idx];
      if (!sector) continue;
      const sectorNodes = config.nodes.filter((n) => n.sectorId === sector.id);
      const count = Math.max(1, sectorNodes.length);
      const span = (count / totalNodes) * 360;
      const startDeg = cursorDeg;
      const endDeg = cursorDeg + span;
      cursorDeg = endDeg;

      const midDeg = (startDeg + endDeg) / 2;
      const isBottomHalf = Math.sin(degToRad(midDeg)) >= 0;

      // Distribute nodes evenly within sector angular span
      const innerPadding = sectorNodes.length === 1 ? span / 2 : span * 0.23;
      const usableSpan = Math.max(10, span - innerPadding * 2);

      // For lower sectors, order nodes cleanly from outer/left to bottom/right
      const orderedNodes = isBottomHalf && idx === 1 ? sectorNodes : sectorNodes;

      const placedNodes = orderedNodes.map((node, nodeIdx) => {
        // For lower-left (SCM) and lower-right (PRODUCTIVITY), place from upper edge inward toward 90°
        const t =
          orderedNodes.length === 1
            ? 0.5
            : nodeIdx / (orderedNodes.length - 1);
        const angleDeg =
          idx === 1
            ? endDeg - innerPadding - t * usableSpan
            : idx === 2
              ? endDeg - innerPadding - t * usableSpan
              : startDeg + innerPadding + t * usableSpan;

        const rad = degToRad(angleDeg);
        const [nx, ny] = isoPoint(NODE_ORBIT_R * Math.cos(rad), NODE_ORBIT_R * Math.sin(rad));
        const [ax, ay] = isoPoint(SECTOR_INNER_R * Math.cos(rad), SECTOR_INNER_R * Math.sin(rad));
        return { node, angleDeg, x: nx, y: ny, anchorX: ax, anchorY: ay };
      });

      results.push({
        sector,
        startDeg,
        endDeg,
        midDeg,
        path: buildSectorPath(startDeg, endDeg),
        labelArcPath: buildLabelArcPath(startDeg, endDeg, isBottomHalf),
        isBottomHalf,
        nodes: placedNodes,
      });
    }

    return results;
  }, [config]);

  // Smooth RAF loop for eye tracking & protocol ring rotation (zero React re-renders per frame)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let targetEyeX = 0;
    let targetEyeY = 0;
    let curEyeX = 0;
    let curEyeY = 0;
    let ringDeg = 28;
    let lastTime = performance.now();
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Convert hub eye position (600, 354) from SVG coords to viewport coords
      const scale = Math.min(rect.width / HUB_VIEWBOX_W, rect.height / HUB_VIEWBOX_H);
      const offsetX = rect.left + (rect.width - HUB_VIEWBOX_W * scale) / 2;
      const offsetY = rect.top + (rect.height - HUB_VIEWBOX_H * scale) / 2;
      const eyeScreenX = offsetX + HUB_CX * scale;
      const eyeScreenY = offsetY + (HUB_CY - 24) * scale;

      const dx = e.clientX - eyeScreenX;
      const dy = e.clientY - eyeScreenY;
      const dist = Math.hypot(dx, dy);

      if (dist < 1) {
        targetEyeX = 0;
        targetEyeY = 0;
        return;
      }

      const maxTravel = Math.min(1, dist / 240);
      const angle = Math.atan2(dy, dx);
      targetEyeX = Math.cos(angle) * 10.5 * maxTravel;
      targetEyeY = Math.sin(angle) * 5.2 * maxTravel;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Smooth damped eye tracking
      curEyeX += (targetEyeX - curEyeX) * 0.16;
      curEyeY += (targetEyeY - curEyeY) * 0.16;
      if (pupilRef.current) {
        pupilRef.current.setAttribute(
          "transform",
          `translate(${curEyeX.toFixed(2)}, ${curEyeY.toFixed(2)})`
        );
      }

      // Orbit the protocol labels (MCP, Skills, CLI) smoothly around the white track
      if (!prefersReducedMotion && !ringPausedRef.current) {
        ringDeg = (ringDeg + dt * 9) % 360;
      }

      const protocols = config.protocols;
      const step = 360 / Math.max(1, protocols.length);
      protocols.forEach((_, idx) => {
        const el = protocolRefs.current[idx];
        if (!el) return;
        const angleRad = degToRad(ringDeg + idx * step);
        const [px, py] = isoPoint(
          PROTOCOL_ORBIT_R * Math.cos(angleRad),
          PROTOCOL_ORBIT_R * Math.sin(angleRad)
        );
        el.setAttribute("transform", `translate(${px.toFixed(2)}, ${py.toFixed(2)})`);
        const sinVal = Math.sin(angleRad);
        const cosVal = Math.cos(angleRad);
        const behindApex = sinVal < -0.58 && Math.abs(cosVal) < 0.34;
        el.style.opacity = behindApex ? "0" : "1";
        el.style.pointerEvents = behindApex ? "none" : "auto";
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [config.protocols]);

  // Subtle periodic natural eye blink
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let timeoutId = 0;
    const scheduleBlink = () => {
      timeoutId = window.setTimeout(() => {
        setIsBlinking(true);
        window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 125);
      }, 4800 + Math.random() * 2600);
    };

    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Pause ring orbit when hovering or selecting a protocol pill
  useEffect(() => {
    ringPausedRef.current =
      hoveredProtocolId !== null || selectedItem?.kind === "protocol";
  }, [hoveredProtocolId, selectedItem]);

  const tileHalf = 34;
  const tileRadius = 10;
  const tileBevel = 11;

  return (
    <div className={styles.hubWrapper}>
      <svg
        ref={svgRef}
        className={styles.hubSvg}
        viewBox={`0 0 ${HUB_VIEWBOX_W} ${HUB_VIEWBOX_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${config.showcaseTitle} interactive isometric diagram`}
      >
        <defs>
          {/* Pyramid vibrant magenta gradient */}
          <linearGradient id="pyramidGrad" x1="25%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" stopColor="#ff7ee3" />
            <stop offset="50%" stopColor="#f524c0" />
            <stop offset="100%" stopColor="#c4149a" />
          </linearGradient>

          {/* Subtle stipple noise overlay for pyramid illustration depth */}
          <filter id="pyramidGrain" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 1   0 0 0 0 0.9   0 0 0 0 1  0 0 0 0.14 0"
              in="noise"
              result="tintedNoise"
            />
            <feComposite in="tintedNoise" in2="SourceGraphic" operator="in" />
          </filter>

          {/* Soft radial iris gradient */}
          <radialGradient id="irisGrad" cx="50%" cy="62%" r="55%">
            <stop offset="0%" stopColor="#6934b8" />
            <stop offset="55%" stopColor="#2c134f" />
            <stop offset="100%" stopColor="#120726" />
          </radialGradient>

          {/* Clip path keeping the moving pupil cleanly inside the almond sclera */}
          <clipPath id="eyeScleraClip">
            <path
              d={`M ${HUB_CX - 25} ${HUB_CY - 13} Q ${HUB_CX} ${HUB_CY - 35} ${HUB_CX + 25} ${HUB_CY - 13} Q ${HUB_CX} ${HUB_CY + 3} ${HUB_CX - 25} ${HUB_CY - 13} Z`}
            />
          </clipPath>

          {/* Soft shadow blur for lifted tiles */}
          <filter id="tileSoftShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" />
          </filter>

          {/* Curved arc paths for sector titles */}
          {computedSectors.map((cs) => (
            <path key={`arc-${cs.sector.id}`} id={`sector-arc-${cs.sector.id}`} d={cs.labelArcPath} />
          ))}
        </defs>

        {/* 1. 3D Extruded Dark Wheel Base + Sculpted Light Track Surface */}
        <g className={styles.wheelBase}>
          {[10, 8, 6, 4, 2].map((dy) => (
            <ellipse
              key={dy}
              cx={HUB_CX}
              cy={HUB_CY + dy}
              rx={HUB_RX}
              ry={HUB_RY}
              fill="#111115"
            />
          ))}
          <ellipse
            cx={HUB_CX}
            cy={HUB_CY}
            rx={HUB_RX}
            ry={HUB_RY}
            fill="#efefef"
            stroke="#111115"
            strokeWidth="2.4"
          />
        </g>

        {/* 2. Colored Isometric Sectors + Arc Labels */}
        {computedSectors.map((cs) => {
          const isSectorSelected =
            selectedItem?.kind === "sector" && selectedItem.sector.id === cs.sector.id;
          return (
            <g
              key={cs.sector.id}
              className={styles.sectorGroup}
              onClick={() =>
                onSelect({
                  kind: "sector",
                  sector: cs.sector,
                  nodes: cs.nodes.map((n) => n.node),
                })
              }
            >
              <path
                className={styles.sectorFill}
                d={cs.path}
                fill={cs.sector.color}
                stroke={isSectorSelected ? "#141418" : "#111115"}
                strokeWidth={isSectorSelected ? "3.2" : "2.4"}
                strokeLinejoin="round"
              />
              <text
                className={styles.sectorLabel}
                fill={cs.sector.labelColor}
                dy={cs.isBottomHalf ? "4" : "5"}
              >
                <textPath
                  href={`#sector-arc-${cs.sector.id}`}
                  startOffset="50%"
                  textAnchor="middle"
                >
                  {cs.sector.label}
                </textPath>
              </text>
            </g>
          );
        })}

        {/* 3. Cast Floor Shadows (always rendered BELOW connectors & tiles so labels never darken) */}
        <g pointerEvents="none">
          {computedSectors.flatMap((cs) =>
            cs.nodes.map(({ node, x, y }) => {
              const isHighlighted =
                hoveredNodeId === node.id ||
                (selectedItem?.kind === "node" && selectedItem.node.id === node.id);
              return (
                <g
                  key={`shadow-${node.id}`}
                  transform={`translate(${x}, ${y})`}
                  style={{
                    opacity: isHighlighted ? 1 : 0,
                    transition: "opacity 200ms ease",
                  }}
                >
                  <rect
                    x={-tileHalf}
                    y={-tileHalf}
                    width={tileHalf * 2}
                    height={tileHalf * 2}
                    rx={tileRadius}
                    fill={cs.sector.shadowTint}
                    filter="url(#tileSoftShadow)"
                    transform={`translate(10, 12) scale(1, ${HUB_ISO_Y}) rotate(45)`}
                  />
                </g>
              );
            })
          )}
        </g>

        {/* 4. Dashed Connectors (originating cleanly at outer ring edge -> node center) */}
        <g pointerEvents="none">
          {computedSectors.flatMap((cs) =>
            cs.nodes.map(({ node, x, y, anchorX, anchorY }) => {
              const isHovered = hoveredNodeId === node.id;
              const isSelected =
                selectedItem?.kind === "node" && selectedItem.node.id === node.id;
              const isActive = isHovered || isSelected;
              const targetY = isActive ? y - 14 : y;
              const midX = (anchorX + x) / 2;
              const midY = (anchorY + targetY) / 2 - (isActive ? 10 : 4);
              const d = `M ${fmt(anchorX)} ${fmt(anchorY)} Q ${fmt(midX)} ${fmt(midY)} ${fmt(x)} ${fmt(targetY)}`;

              return (
                <g key={`conn-${node.id}`}>
                  <path
                    d={d}
                    className={
                      isActive
                        ? `${styles.connectorBase} ${styles.connectorActive}`
                        : styles.connectorBase
                    }
                  />
                  {!isActive && <path d={d} className={styles.connectorPulse} />}
                </g>
              );
            })
          )}
        </g>

        {/* 5. Orbiting Protocol Labels (MCP, Skills, CLI) inside wide clear inner ring */}
        <g aria-label="Core integration protocols">
          {config.protocols.map((protocol, idx) => {
            const isSelected =
              selectedItem?.kind === "protocol" && selectedItem.protocol.id === protocol.id;
            const pillW = Math.max(46, protocol.label.length * 8.5 + 18);
            return (
              <g
                key={protocol.id}
                ref={(el) => {
                  protocolRefs.current[idx] = el;
                }}
                className={
                  isSelected
                    ? `${styles.protocolGroup} ${styles.protocolGroupActive}`
                    : styles.protocolGroup
                }
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${protocol.title}`}
                onMouseEnter={() => setHoveredProtocolId(protocol.id)}
                onMouseLeave={() =>
                  setHoveredProtocolId((prev) => (prev === protocol.id ? null : prev))
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect({ kind: "protocol", protocol });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect({ kind: "protocol", protocol });
                  }
                }}
              >
                <rect
                  className={styles.protocolPill}
                  x={-pillW / 2}
                  y={-12}
                  width={pillW}
                  height={24}
                  rx={12}
                />
                <text
                  className={styles.protocolText}
                  x="0"
                  y="3.8"
                  textAnchor="middle"
                >
                  {protocol.label}
                </text>
              </g>
            );
          })}
        </g>

        {/* 6. Central Pedestal Basin & Pointer-Tracking Eye Pyramid */}
        <g
          className={
            selectedItem?.kind === "center"
              ? `${styles.centerHubGroup} ${styles.centerHubGroupActive}`
              : styles.centerHubGroup
          }
          role="button"
          tabIndex={0}
          aria-label={`Inspect ${config.centerHub.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect({ kind: "center", centerHub: config.centerHub });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect({ kind: "center", centerHub: config.centerHub });
            }
          }}
        >
          {/* Dark 3D cylindrical pedestal skirt */}
          {[14, 11, 8, 5, 2].map((dy) => (
            <ellipse
              key={dy}
              cx={HUB_CX}
              cy={HUB_CY + dy}
              rx={PEDESTAL_OUTER_R}
              ry={PEDESTAL_OUTER_R * HUB_ISO_Y}
              fill="#0d0816"
            />
          ))}

          {/* Electric-violet beveled rim */}
          <ellipse
            cx={HUB_CX}
            cy={HUB_CY}
            rx={PEDESTAL_OUTER_R}
            ry={PEDESTAL_OUTER_R * HUB_ISO_Y}
            fill="#6e3df1"
            stroke="#111115"
            strokeWidth="2.4"
          />

          {/* Obsidian inner basin */}
          <ellipse
            cx={HUB_CX}
            cy={HUB_CY + 1}
            rx={PEDESTAL_OUTER_R - 9}
            ry={(PEDESTAL_OUTER_R - 9) * HUB_ISO_Y}
            fill="#12072f"
            stroke="#2a1566"
            strokeWidth="1.5"
          />

          {/* Pyramid + Eye with subtle hover lift */}
          <g className={styles.centerHubLift}>
            {/* Rounded triangular pyramid body */}
            <path
              d={`M ${HUB_CX} ${HUB_CY - 64}
                  C ${HUB_CX + 3.5} ${HUB_CY - 64}, ${HUB_CX + 6} ${HUB_CY - 61}, ${HUB_CX + 8.5} ${HUB_CY - 56}
                  L ${HUB_CX + 45} ${HUB_CY + 7}
                  C ${HUB_CX + 47.5} ${HUB_CY + 12}, ${HUB_CX + 43.5} ${HUB_CY + 18}, ${HUB_CX + 35} ${HUB_CY + 20.5}
                  Q ${HUB_CX} ${HUB_CY + 29} ${HUB_CX - 35} ${HUB_CY + 20.5}
                  C ${HUB_CX - 43.5} ${HUB_CY + 18}, ${HUB_CX - 47.5} ${HUB_CY + 12}, ${HUB_CX - 45} ${HUB_CY + 7}
                  L ${HUB_CX - 8.5} ${HUB_CY - 56}
                  C ${HUB_CX - 6} ${HUB_CY - 61}, ${HUB_CX - 3.5} ${HUB_CY - 64}, ${HUB_CX} ${HUB_CY - 64} Z`}
              fill="url(#pyramidGrad)"
              stroke="#111115"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Stipple texture overlay clipped to pyramid shape */}
            <path
              d={`M ${HUB_CX} ${HUB_CY - 64}
                  C ${HUB_CX + 3.5} ${HUB_CY - 64}, ${HUB_CX + 6} ${HUB_CY - 61}, ${HUB_CX + 8.5} ${HUB_CY - 56}
                  L ${HUB_CX + 45} ${HUB_CY + 7}
                  C ${HUB_CX + 47.5} ${HUB_CY + 12}, ${HUB_CX + 43.5} ${HUB_CY + 18}, ${HUB_CX + 35} ${HUB_CY + 20.5}
                  Q ${HUB_CX} ${HUB_CY + 29} ${HUB_CX - 35} ${HUB_CY + 20.5}
                  C ${HUB_CX - 43.5} ${HUB_CY + 18}, ${HUB_CX - 47.5} ${HUB_CY + 12}, ${HUB_CX - 45} ${HUB_CY + 7}
                  L ${HUB_CX - 8.5} ${HUB_CY - 56}
                  C ${HUB_CX - 6} ${HUB_CY - 61}, ${HUB_CX - 3.5} ${HUB_CY - 64}, ${HUB_CX} ${HUB_CY - 64} Z`}
              fill="#ffffff"
              filter="url(#pyramidGrain)"
              pointerEvents="none"
            />

            {/* Eye group with occasional natural blink */}
            <g
              className={
                isBlinking
                  ? `${styles.eyeBlinkGroup} ${styles.eyeBlinking}`
                  : styles.eyeBlinkGroup
              }
            >
              {/* White sclera */}
              <path
                d={`M ${HUB_CX - 25} ${HUB_CY - 13} Q ${HUB_CX} ${HUB_CY - 35} ${HUB_CX + 25} ${HUB_CY - 13} Q ${HUB_CX} ${HUB_CY + 3} ${HUB_CX - 25} ${HUB_CY - 13} Z`}
                fill="#ffffff"
                stroke="#111115"
                strokeWidth="2.3"
                strokeLinejoin="round"
              />

              {/* Pointer-tracking iris & pupil clipped to sclera */}
              <g clipPath="url(#eyeScleraClip)">
                <g ref={pupilRef}>
                  <circle
                    cx={HUB_CX}
                    cy={HUB_CY - 14}
                    r="14"
                    fill="url(#irisGrad)"
                    stroke="#111115"
                    strokeWidth="1.5"
                  />
                  <circle cx={HUB_CX} cy={HUB_CY - 14} r="6.4" fill="#0c0418" />
                  <circle cx={HUB_CX + 4.2} cy={HUB_CY - 18.2} r="2.6" fill="#ffffff" opacity="0.92" />
                  <circle cx={HUB_CX - 3.6} cy={HUB_CY - 9.5} r="1.2" fill="#b78cff" opacity="0.65" />
                </g>
              </g>

              {/* Crisp re-stroke on sclera outline so pupil edge stays ultra clean */}
              <path
                d={`M ${HUB_CX - 25} ${HUB_CY - 13} Q ${HUB_CX} ${HUB_CY - 35} ${HUB_CX + 25} ${HUB_CY - 13} Q ${HUB_CX} ${HUB_CY + 3} ${HUB_CX - 25} ${HUB_CY - 13} Z`}
                fill="none"
                stroke="#111115"
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* 7. 3D Isometric Platform Nodes (tile + label lift together cleanly!) */}
        {computedSectors.flatMap((cs) =>
          cs.nodes.map(({ node, x, y }) => {
            const isSelected =
              selectedItem?.kind === "node" && selectedItem.node.id === node.id;

            return (
              <g
                key={node.id}
                id={`hub-node-${node.id}`}
                transform={`translate(${x}, ${y})`}
                className={
                  isSelected
                    ? `${styles.nodeGroup} ${styles.nodeGroupActive}`
                    : styles.nodeGroup
                }
                role="button"
                tabIndex={0}
                aria-label={`${node.label} — ${node.role}`}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() =>
                  setHoveredNodeId((prev) => (prev === node.id ? null : prev))
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect({ kind: "node", node, sector: cs.sector });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect({ kind: "node", node, sector: cs.sector });
                  }
                }}
              >
                <g className={styles.nodeLift}>
                  {/* Active selection indicator ring */}
                  {isSelected && (
                    <rect
                      className={styles.selectionRing}
                      x={-tileHalf - 6}
                      y={-tileHalf - 6}
                      width={(tileHalf + 6) * 2}
                      height={(tileHalf + 6) * 2}
                      rx={tileRadius + 4}
                      transform={`scale(1, ${HUB_ISO_Y}) rotate(45)`}
                    />
                  )}

                  {/* Solid 3D black bevel wall */}
                  {[1, 0.8, 0.6, 0.4, 0.2].map((step, sIdx) => (
                    <rect
                      key={sIdx}
                      x={-tileHalf}
                      y={-tileHalf}
                      width={tileHalf * 2}
                      height={tileHalf * 2}
                      rx={tileRadius}
                      fill="#111115"
                      transform={`translate(0, ${tileBevel * step}) scale(1, ${HUB_ISO_Y}) rotate(45)`}
                    />
                  ))}

                  {/* Pure white isometric top face */}
                  <rect
                    className={styles.tileTop}
                    x={-tileHalf}
                    y={-tileHalf}
                    width={tileHalf * 2}
                    height={tileHalf * 2}
                    rx={tileRadius}
                    fill="#ffffff"
                    stroke="#111115"
                    strokeWidth="2.4"
                    transform={`scale(1, ${HUB_ISO_Y}) rotate(45)`}
                  />

                  {/* Isometric projected vector logo */}
                  <g transform={`scale(1, ${HUB_ISO_Y}) rotate(45)`}>
                    <BrandIcon icon={node.icon} />
                  </g>

                  {/* Crisp white-haloed node label lifted cleanly with the tile */}
                  <text
                    className={styles.nodeLabel}
                    x="0"
                    y={49}
                    textAnchor="middle"
                  >
                    {node.label}
                  </text>
                </g>
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
}
