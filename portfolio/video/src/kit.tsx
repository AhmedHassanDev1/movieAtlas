// Shared visual language: the app's palette, its red section bar, masked type and a camera over screenshots.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

export const C = { bg: "#0A0A0A", panel: "#141414", line: "#2E2E2E", red: "#E50914", text: "#FFFFFF", dim: "#B3B3B3" };
export const FONT = "Inter, 'Segoe UI', sans-serif";
export const shot = (name: string) => staticFile(`shots/${name}.jpg`);

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 to 1 between two frames, eased and clamped. */
export const rise = (frame: number, from: number, length = 24) =>
  interpolate(frame, [from, from + length], [0, 1], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Piecewise eased interpolation through [frame, value] keys. */
export const keys = (frame: number, points: [number, number][]) =>
  points.length === 1 ? points[0][1] : interpolate(frame, points.map((p) => p[0]), points.map((p) => p[1]),
    { easing: inOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Words slide up out of a mask, one after another. */
export const Words: React.FC<{ text: string; at?: number; size: number; weight?: number; color?: string; stagger?: number }> =
  ({ text, at = 0, size, weight = 800, color = C.text, stagger = 4 }) => {
    const frame = useCurrentFrame();
    return (
      <div style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.08, letterSpacing: size > 50 ? -size * 0.03 : 0 }}>
        {text.split("\n").map((line, l) => (
          <div key={l} style={{ whiteSpace: "nowrap" }}>
            {line.split(" ").map((word, i) => (
              <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: size * 0.1, marginRight: size * 0.24 }}>
                <span style={{ display: "inline-block", translate: `0px ${(1 - rise(frame, at + (l * 3 + i) * stagger)) * size * 1.3}px` }}>{word}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    );
  };

export const Kicker: React.FC<{ children: string; at?: number }> = ({ children, at = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: rise(frame, at), marginBottom: 26 }}>
      <div style={{ width: 7, height: 38 * rise(frame, at), background: C.red }} />
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 6, textTransform: "uppercase", color: C.dim }}>{children}</div>
    </div>
  );
};

export type Cam = [frame: number, cx: number, cy: number, zoom: number];
export type Cursor = [frame: number, x: number, y: number];
export type State = [frame: number, name: string];

/**
 * A window showing captured screens. Camera and cursor use the capture's own 1600x900 coordinates,
 * so a position measured on a screenshot can be used as is.
 */
export const Screen: React.FC<{ width: number; states: State[]; cam?: Cam[]; cursor?: Cursor[]; clicks?: number[]; fade?: number }> =
  ({ width, states, cam = [[0, 800, 450, 1]], cursor, clicks = [], fade = 6 }) => {
    const frame = useCurrentFrame();
    const s = width / 1600;
    const at = (i: 1 | 2 | 3) => keys(frame, cam.map((k) => [k[0], k[i]] as [number, number]));
    const zoom = at(3);
    // Keep the picture covering the window while the camera moves.
    const clamp = (v: number, half: number, max: number) => Math.min(Math.max(v, half), max - half);
    const cx = clamp(at(1), 800 / zoom, 1600);
    const cy = clamp(at(2), 450 / zoom, 900);
    return (
      <div style={{ width, height: width * 0.5625, overflow: "hidden", borderRadius: 18, border: `1px solid ${C.line}`, boxShadow: "0 50px 120px rgba(0,0,0,.75)", background: C.bg, position: "relative" }}>
        <div style={{ position: "absolute", width: 1600, height: 900, transformOrigin: "0 0", transform: `scale(${s * zoom}) translate(${800 / zoom - cx}px, ${450 / zoom - cy}px)` }}>
          {states.map(([from, name], i) => frame >= from && (i === states.length - 1 || frame < states[i + 1][0] + fade) && (
            <Img key={name + i} src={shot(name)} style={{ position: "absolute", width: 1600, height: 900, opacity: i === 0 ? 1 : interpolate(frame, [from, from + fade], [0, 1], { extrapolateRight: "clamp" }) }} />
          ))}
          {clicks.map((c) => frame >= c && frame < c + 18 && cursor && (
            <div key={c} style={{ position: "absolute", left: keys(c, cursor.map((k) => [k[0], k[1]])) - 40, top: keys(c, cursor.map((k) => [k[0], k[2]])) - 40, width: 80, height: 80, borderRadius: 80, border: `4px solid ${C.red}`, scale: String(0.3 + rise(frame, c, 18)), opacity: 1 - rise(frame, c, 18) }} />
          ))}
          {cursor && (
            <svg width="34" height="44" viewBox="0 0 17 22" style={{ position: "absolute", left: keys(frame, cursor.map((k) => [k[0], k[1]])), top: keys(frame, cursor.map((k) => [k[0], k[2]])), opacity: rise(frame, cursor[0][0] - 8, 8), filter: "drop-shadow(0 3px 6px rgba(0,0,0,.6))" }}>
              <path d="M1 1l0 17 4.5-4 3 7 3-1.3-3-6.8 6.5 0z" fill="#fff" stroke="#000" strokeWidth="1.2" />
            </svg>
          )}
        </div>
      </div>
    );
  };

export const Phone: React.FC<{ name: string; width: number; scroll?: number }> = ({ name, width }) => (
  <div style={{ width, height: width * (844 / 390), borderRadius: width * 0.12, border: `${width * 0.025}px solid #202020`, overflow: "hidden", boxShadow: "0 50px 110px rgba(0,0,0,.8)" }}>
    <Img src={shot(name)} style={{ width: "100%", display: "block" }} />
  </div>
);

/** Scene shell: opens with a diagonal mask wipe over the previous scene and drifts slowly. */
export const Scene: React.FC<{ children: React.ReactNode; wipe?: boolean }> = ({ children, wipe = true }) => {
  const frame = useCurrentFrame();
  const p = wipe ? interpolate(frame, [0, 20], [0, 1], { easing: inOut, extrapolateRight: "clamp" }) : 1;
  const edge = -20 + p * 140;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: C.text }}>
      <AbsoluteFill style={{ background: C.bg, clipPath: `polygon(0 0, ${edge + 18}% 0, ${edge}% 100%, 0 100%)` }}>
        <AbsoluteFill style={{ background: "radial-gradient(1200px 700px at 85% 10%, rgba(229,9,20,.13), transparent 65%)" }} />
        {children}
      </AbsoluteFill>
      {wipe && p < 1 && <div style={{ position: "absolute", top: -100, bottom: -100, left: `${edge + 9}%`, width: 8, background: C.red, rotate: "17.8deg" }} />}
    </AbsoluteFill>
  );
};

export const At: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>
);
