import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { useGameEventListener } from "../hooks/useGameEventListener";
import { getWitchChance, isHalloweenPeriod } from "../services/halloweenSeason";

export const WITCH_DURATION_MS = 3800;

export default function WitchOverlay() {
  const { resolvedTheme } = useTheme();
  const [animating, setAnimating] = useState(false);
  const animatingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerWitch = useCallback(() => {
    if (animatingRef.current) return;
    animatingRef.current = true;
    setAnimating(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      animatingRef.current = false;
      setAnimating(false);
    }, WITCH_DURATION_MS);
  }, []);

  const handleGameCompleted = useCallback(() => {
    const isSeasonalOrTheme = resolvedTheme === "halloween" || isHalloweenPeriod();
    if (!isSeasonalOrTheme) return;

    if (Math.random() < getWitchChance()) {
      triggerWitch();
    }
  }, [resolvedTheme, triggerWitch]);

  useGameEventListener("game:completed", handleGameCompleted);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!animating) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      data-testid="witch-overlay"
    >
      <div className="absolute -left-[260px] top-[16vh] w-[180px] will-change-transform animate-witch-traverse sm:w-[220px]">
        <svg
          aria-hidden="true"
          className="h-auto w-full drop-shadow-[0_8px_18px_rgba(249,115,22,0.45)]"
          data-testid="witch-svg"
          fill="none"
          viewBox="0 0 220 120"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Magic sparkles trailing behind the broom */}
          <path
            d="M18 68 L20 73 L25 75 L20 77 L18 82 L16 77 L11 75 L16 73 Z"
            fill="#a3e635"
          />
          <circle cx="30" cy="88" fill="#fb923c" r="2.2" />
          <circle cx="12" cy="88" fill="#fbbf24" r="1.6" />
          <path
            d="M36 62 L37.5 65.5 L41 67 L37.5 68.5 L36 72 L34.5 68.5 L31 67 L34.5 65.5 Z"
            fill="#f97316"
          />

          {/* Broomstick handle & bristles */}
          <path d="M48 79 L204 56" stroke="#92400e" strokeLinecap="round" strokeWidth="4.5" />
          <path d="M48 78 L204 55" stroke="#d97706" strokeLinecap="round" strokeWidth="1.5" />
          <path
            d="M58 75 L22 65 L29 76 L18 82 L30 86 L23 96 L60 83 Z"
            fill="#d97706"
            stroke="#92400e"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
          <path
            d="M55 78 L28 74 M56 80 L25 83 M56 82 L30 90"
            stroke="#fbbf24"
            strokeLinecap="round"
            strokeWidth="1.3"
          />
          <rect fill="#f97316" height="10" rx="1.5" transform="rotate(-8 56 79)" width="5" x="55" y="74" />

          {/* Flowing witch cloak */}
          <path
            d="M108 42 C92 50, 74 58, 60 72 C78 75, 98 73, 122 68 L118 44 Z"
            fill="#1e1035"
            stroke="#a855f7"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />

          {/* Witch torso & dress */}
          <path
            d="M108 40 L127 42 L134 68 L108 71 Z"
            fill="#1e1035"
            stroke="#a855f7"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
          <path d="M110 56 L130 57" stroke="#f97316" strokeLinecap="round" strokeWidth="3" />

          {/* Dangling leg & pointed boot */}
          <path
            d="M124 68 L138 77 L147 73 L144 79 L135 81 L118 71 Z"
            fill="#1e1035"
            stroke="#a855f7"
            strokeLinejoin="round"
            strokeWidth="1.3"
          />

          {/* Arm gripping the broom */}
          <path
            d="M122 47 L150 61 L147 65 L118 53 Z"
            fill="#1e1035"
            stroke="#a855f7"
            strokeLinejoin="round"
            strokeWidth="1.3"
          />

          {/* Head profile */}
          <path
            d="M116 30 C116 24, 127 23, 130 29 L134 32 L130 34 C129 38, 124 40, 119 39 C116 38, 115 34, 116 30 Z"
            fill="#1e1035"
            stroke="#a855f7"
            strokeLinejoin="round"
            strokeWidth="1.4"
          />

          {/* Pointed witch hat */}
          <path
            d="M111 26 L119 6 L128 14 L132 25 Z"
            fill="#1e1035"
            stroke="#a855f7"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
          <path
            d="M101 27 Q122 21 143 28 Q122 26 101 27 Z"
            fill="#1e1035"
            stroke="#a855f7"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
          <path d="M112 23 L131 23.5" stroke="#f97316" strokeLinecap="round" strokeWidth="2.8" />
          <rect fill="#fbbf24" height="3.5" rx="0.6" width="3.5" x="121" y="21.5" />
        </svg>
      </div>
    </div>
  );
}
