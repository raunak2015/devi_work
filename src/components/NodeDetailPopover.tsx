"use client";

import React from "react";
import type { SelectedItem } from "./IsometricHub";
import { BrandIcon } from "./BrandIcons";
import styles from "./NodeDetailPopover.module.css";

interface NodeDetailPopoverProps {
  item: SelectedItem;
  onClose: () => void;
  onStepNode?: (direction: -1 | 1) => void;
}

export function NodeDetailPopover({
  item,
  onClose,
  onStepNode,
}: NodeDetailPopoverProps) {
  let swatchColor = "#f524c0";
  let kicker = "Core";
  let title = "";
  let subtitle = "";
  let description = "";
  let tags: string[] = [];
  let href: string | undefined;
  let ctaLabel: string | undefined;

  if (item.kind === "node") {
    swatchColor = item.sector.color;
    kicker = item.sector.label;
    title = item.node.label;
    subtitle = item.node.role;
    description = item.node.description;
    tags = item.node.highlights;
    href = item.node.href;
    ctaLabel = item.node.ctaLabel;
  } else if (item.kind === "protocol") {
    swatchColor = "#6e3df1";
    kicker = "Integration Layer";
    title = `${item.protocol.label} — ${item.protocol.title}`;
    subtitle = "Core Routing Bridge";
    description = item.protocol.description;
    tags = item.protocol.highlights;
  } else if (item.kind === "sector") {
    swatchColor = item.sector.color;
    kicker = "Domain Sector";
    title = item.sector.label;
    subtitle = `${item.nodes.length} connected tools`;
    description = item.sector.summary;
    tags = item.nodes.map((n) => n.label);
  } else {
    swatchColor = "#f524c0";
    kicker = "Architecture Core";
    title = item.centerHub.title;
    subtitle = item.centerHub.subtitle;
    description = item.centerHub.description;
    tags = item.centerHub.highlights;
  }

  return (
    <aside
      className={styles.popover}
      role="dialog"
      aria-label={`${title} details`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={styles.header}>
        <div className={styles.badgeRow}>
          <span
            className={styles.colorSwatch}
            style={{ backgroundColor: swatchColor }}
            aria-hidden="true"
          />
          <span className={styles.kicker}>{kicker}</span>
        </div>

        <button
          type="button"
          id="popover-close-btn"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close detail panel"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M2.5 2.5L11.5 11.5M11.5 2.5L2.5 11.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <div className={styles.titleRow}>
        {item.kind === "node" && (
          <div className={styles.iconTile} aria-hidden="true">
            <svg width="26" height="26" viewBox="-22 -22 44 44">
              <BrandIcon icon={item.node.icon} />
            </svg>
          </div>
        )}
        <div>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
      </div>

      <p className={styles.description}>{description}</p>

      {tags.length > 0 && (
        <div className={styles.tags}>
          {tags.map((tag) => (
            <span key={tag} className={styles.tag}>
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className={styles.footer}>
        <div className={styles.navGroup}>
          {onStepNode && (
            <>
              <button
                type="button"
                id="popover-prev-btn"
                className={styles.navBtn}
                onClick={() => onStepNode(-1)}
                aria-label="Previous node"
              >
                ← Prev
              </button>
              <button
                type="button"
                id="popover-next-btn"
                className={styles.navBtn}
                onClick={() => onStepNode(1)}
                aria-label="Next node"
              >
                Next →
              </button>
            </>
          )}
        </div>

        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.ctaLink}
          >
            {ctaLabel ?? "Open"}
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </aside>
  );
}
