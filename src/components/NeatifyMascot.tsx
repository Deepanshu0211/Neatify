import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {useWorld} from "../lib/world";

export type MascotState =
  | "idle"
  | "walking"
  | "happy"
  | "curious"
  | "working"
  | "carrying"
  | "scanning"
  | "organizing"
  | "confused"
  | "sleepy"
  | "sitting"
  | "celebrating"
  | "success"
  | "error"
  | "sleeping"
  | "empty";
const aliases: Partial<Record<MascotState, string>> = {
  walking: "idle",
  success: "celebrating",
  error: "confused",
  sleeping: "sleepy",
  empty: "idle",
};

/** Shared brand asset; never draw a screen-specific version of the character. */
export default function NeatifyMascot({
  state = "idle",
  size = 64,
  portrait = false,
  decorative = true,
  onInteract,
}: {
  state?: MascotState;
  size?: number;
  portrait?: boolean;
  decorative?: boolean;
  onInteract?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const world=useWorld();
  const [blinking, setBlinking] = useState(false);
  useEffect(() => {
    setBlinking(false);
    if (reduceMotion || world.motion === "off" || portrait || !["idle", "sitting"].includes(state))
      return;
    let closeEyes: ReturnType<typeof setTimeout> | undefined;
    let timer:ReturnType<typeof setTimeout>;
    function schedule(){clearTimeout(timer);if(!document.hidden&&document.hasFocus())timer=setTimeout(()=>{setBlinking(true);closeEyes=setTimeout(()=>{setBlinking(false);schedule();},120+Math.random()*60);},2500+Math.random()*5000);}
    function visibility(){clearTimeout(closeEyes);setBlinking(false);schedule();}
    schedule();document.addEventListener("visibilitychange",visibility);window.addEventListener("focus",visibility);window.addEventListener("blur",visibility);
    return () => {
      clearTimeout(timer);
      clearTimeout(closeEyes);
      document.removeEventListener("visibilitychange",visibility);window.removeEventListener("focus",visibility);window.removeEventListener("blur",visibility);
    };
  }, [state, portrait, reduceMotion,world.motion]);
  const iconSize = [16, 24, 32, 48, 64, 128, 256].find((n) => n >= size) ?? 256;
  const expression = aliases[state] ?? state;
  const src = portrait
    ? `/mascot/head-${iconSize}.png`
    : expression === "sitting"
      ? `/mascot/sitting-eye-${blinking ? "closed" : "open"}.png`
      : `/mascot/${blinking ? "blink" : expression}.png`;
  return (
    <img
      src={src}
      alt={decorative ? "" : `Neatify woodland companion, ${state}`}
      aria-hidden={!onInteract && decorative || undefined}
      aria-label={onInteract ? "Say hello to Pip" : undefined}
      draggable={false}
      role={onInteract ? "button" : undefined}
      tabIndex={onInteract ? 0 : undefined}
      onClick={onInteract}
      onKeyDown={(event) => {
        if (onInteract && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onInteract();
        }
      }}
      width={size}
      height={size}
      className={`neatify-mascot mascot-${state} ${!reduceMotion && !portrait && expression === "celebrating" ? "mascot-success" : ""}`}
      style={{
        width: size,
        height: size,
        imageRendering: "pixelated",
        objectFit: "contain",
        flexShrink: 0,
      }}
    />
  );
}
