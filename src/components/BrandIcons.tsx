import React from "react";
import type { IconKey } from "@/data/hubConfig";

interface BrandIconProps {
  icon: IconKey;
}

/**
 * Crisp inline vector icons centered at (0, 0) within a 48x48 local coordinate frame.
 * Designed to be projected cleanly onto the isometric tile surface.
 */
export function BrandIcon({ icon }: BrandIconProps) {
  switch (icon) {
    case "claude": {
      // Anthropic-style 12-ray starburst in warm coral
      const rays = Array.from({ length: 12 }, (_, idx) => {
        const angle = idx * 30;
        const innerR = idx % 2 === 0 ? 3.2 : 4.2;
        const outerR = idx % 2 === 0 ? 20 : 17.5;
        return (
          <path
            key={idx}
            d={`M -1.55 -${innerR} L -0.95 -${outerR} L 0.95 -${outerR} L 1.55 -${innerR} Z`}
            transform={`rotate(${angle})`}
          />
        );
      });
      return (
        <g fill="#d97757" aria-hidden="true">
          <circle cx="0" cy="0" r="4.5" />
          {rays}
        </g>
      );
    }

    case "chatgpt": {
      // Clean OpenAI 6-loop geometric emblem
      const loops = Array.from({ length: 6 }, (_, idx) => (
        <path
          key={idx}
          d="M -4.2 -6.2 C -4.2 -13.2, 2.2 -17.5, 8.6 -14.2 C 13.8 -11.5, 14.2 -4.8, 9.2 -1.6 L 0.6 3.5"
          transform={`rotate(${idx * 60})`}
        />
      ));
      return (
        <g
          fill="none"
          stroke="#111115"
          strokeWidth="2.55"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {loops}
        </g>
      );
    }

    case "grok": {
      // Stylized orbital slash emblem
      return (
        <g aria-hidden="true">
          <circle
            cx="0"
            cy="0"
            r="14.5"
            fill="none"
            stroke="#111115"
            strokeWidth="3.8"
          />
          <path
            d="M -18 18 L 18 -18"
            stroke="#ffffff"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M -17 17 L 17 -17"
            stroke="#111115"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M -4 -8 L 8 -8 L 4 8 L -8 8 Z"
            fill="#111115"
            opacity="0.12"
          />
        </g>
      );
    }

    case "github": {
      // Crisp Octocat silhouette inside circle
      return (
        <g aria-hidden="true">
          <path
            fill="#111115"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M 0 -20 C -11.05 -20 -20 -11.05 -20 0 C -20 8.84 -14.27 16.34 -6.32 18.99 C -5.32 19.17 -4.96 18.56 -4.96 18.03 C -4.96 17.56 -4.98 16.0 -4.98 14.34 C -10.55 15.55 -11.72 11.98 -11.72 11.98 C -12.63 9.66 -13.94 9.05 -13.94 9.05 C -15.76 7.81 -13.8 7.83 -13.8 7.83 C -11.79 7.97 -10.73 9.9 -10.73 9.9 C -8.94 12.96 -6.04 12.08 -4.89 11.57 C -4.71 10.27 -4.19 9.39 -3.62 8.89 C -8.06 8.38 -12.73 6.67 -12.73 -0.99 C -12.73 -3.17 -11.95 -4.96 -10.67 -6.36 C -10.88 -6.86 -11.56 -8.9 -10.48 -11.65 C -10.48 -11.65 -8.8 -12.19 -4.98 -9.6 C -3.38 -10.04 -1.68 -10.27 0 -10.28 C 1.68 -10.27 3.38 -10.04 4.98 -9.6 C 8.8 -12.19 10.48 -11.65 10.48 -11.65 C 11.56 -8.9 10.88 -6.86 10.67 -6.36 C 11.95 -4.96 12.73 -3.17 12.73 -0.99 C 12.73 6.69 8.05 8.38 3.6 8.88 C 4.32 9.5 4.96 10.72 4.96 12.59 C 4.96 15.27 4.94 17.43 4.94 18.03 C 4.94 18.57 5.3 19.19 6.32 18.99 C 14.27 16.34 20 8.84 20 0 C 20 -11.05 11.05 -20 0 -20 Z"
          />
        </g>
      );
    }

    case "gitlab": {
      // Classic 3-tone GitLab geometric fox
      return (
        <g aria-hidden="true">
          {/* Center red triangle */}
          <polygon points="0,17 -7.5,-3 7.5,-3" fill="#e24329" />
          {/* Left dark orange wing */}
          <polygon points="0,17 -7.5,-3 -18,-3" fill="#fc6d26" />
          <polygon points="0,17 -18,-3 -19.5,4.2" fill="#fca326" />
          {/* Left ear */}
          <polygon points="-18,-3 -13.5,-16.5 -7.5,-3" fill="#e24329" />
          {/* Right orange wing */}
          <polygon points="0,17 7.5,-3 18,-3" fill="#fc6d26" />
          <polygon points="0,17 18,-3 19.5,4.2" fill="#fca326" />
          {/* Right ear */}
          <polygon points="18,-3 13.5,-16.5 7.5,-3" fill="#e24329" />
        </g>
      );
    }

    case "slack": {
      // 4-color Slack mark
      return (
        <g aria-hidden="true">
          {/* Top-left blue */}
          <rect x="-16" y="-7.5" width="12" height="5.2" rx="2.6" fill="#36c5f0" />
          <path d="M -9.2 -16 A 2.6 2.6 0 0 1 -4 -16 L -4 -10.8 L -6.6 -10.8 A 2.6 2.6 0 0 1 -9.2 -13.4 Z" fill="#36c5f0" />
          {/* Top-right green */}
          <rect x="2.3" y="-16" width="5.2" height="12" rx="2.6" fill="#2eb67d" />
          <path d="M 10.8 -9.2 A 2.6 2.6 0 0 1 16 -9.2 A 2.6 2.6 0 0 1 13.4 -4 L 10.8 -4 Z" fill="#2eb67d" />
          {/* Bottom-right yellow */}
          <rect x="4" y="2.3" width="12" height="5.2" rx="2.6" fill="#ecb22e" />
          <path d="M 4 10.8 L 6.6 10.8 A 2.6 2.6 0 0 1 9.2 13.4 L 9.2 16 A 2.6 2.6 0 0 1 4 16 Z" fill="#ecb22e" />
          {/* Bottom-left magenta */}
          <rect x="-7.5" y="4" width="5.2" height="12" rx="2.6" fill="#e01e5a" />
          <path d="M -16 9.2 A 2.6 2.6 0 0 1 -13.4 4 L -10.8 4 L -10.8 9.2 A 2.6 2.6 0 0 1 -16 9.2 Z" fill="#e01e5a" />
        </g>
      );
    }

    case "linear": {
      // Linear periwinkle circle with 3 diagonal white cutouts
      return (
        <g aria-hidden="true">
          <circle cx="0" cy="0" r="18.5" fill="#5e6ad2" />
          <g stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round">
            <line x1="-15" y1="2" x2="-2" y2="15" />
            <line x1="-16.5" y1="-5.5" x2="5.5" y2="16.5" />
            <line x1="-13.5" y1="-11.5" x2="11.5" y2="13.5" />
          </g>
        </g>
      );
    }

    case "code": {
      return (
        <g
          fill="none"
          stroke="#111115"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="-7,-9 -16,0 -7,9" />
          <polyline points="7,-9 16,0 7,9" />
          <line x1="2.5" y1="-11" x2="-2.5" y2="11" />
        </g>
      );
    }

    case "terminal": {
      return (
        <g
          fill="none"
          stroke="#111115"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="-17" y="-13" width="34" height="26" rx="4" />
          <polyline points="-10,-4 -4,1 -10,6" />
          <line x1="1" y1="6" x2="10" y2="6" />
        </g>
      );
    }

    case "sparkles":
    default: {
      return (
        <g fill="#111115" aria-hidden="true">
          <path d="M 0 -18 L 3.8 -3.8 L 18 0 L 3.8 3.8 L 0 18 L -3.8 3.8 L -18 0 L -3.8 -3.8 Z" />
          <circle cx="13" cy="-13" r="2.8" />
        </g>
      );
    }
  }
}
