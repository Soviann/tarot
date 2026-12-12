import { useTheme } from "next-themes";

interface BatConfig {
  colorClass: string;
  delay: string;
  duration: string;
  id: number;
  left: string;
  opacity: number;
  top: string;
  width: string;
}

interface EmberConfig {
  colorClass: string;
  delay: string;
  duration: string;
  id: number;
  left: string;
  opacity: number;
  size: string;
  top: string;
}

const BATS: readonly BatConfig[] = [
  {
    colorClass: "text-purple-400",
    delay: "-1.5s",
    duration: "9s",
    id: 1,
    left: "8%",
    opacity: 0.28,
    top: "14%",
    width: "34px",
  },
  {
    colorClass: "text-violet-300",
    delay: "-5.2s",
    duration: "11s",
    id: 2,
    left: "82%",
    opacity: 0.24,
    top: "11%",
    width: "28px",
  },
  {
    colorClass: "text-text-muted",
    delay: "-3.4s",
    duration: "10s",
    id: 3,
    left: "22%",
    opacity: 0.2,
    top: "28%",
    width: "24px",
  },
  {
    colorClass: "text-purple-400",
    delay: "-6.8s",
    duration: "8.5s",
    id: 4,
    left: "68%",
    opacity: 0.26,
    top: "24%",
    width: "32px",
  },
  {
    colorClass: "text-violet-300",
    delay: "-2.1s",
    duration: "12s",
    id: 5,
    left: "88%",
    opacity: 0.18,
    top: "42%",
    width: "22px",
  },
];

const EMBERS: readonly EmberConfig[] = [
  {
    colorClass: "bg-accent-400 shadow-[0_0_8px_var(--color-accent-400)]",
    delay: "-1.2s",
    duration: "8.5s",
    id: 1,
    left: "8%",
    opacity: 0.45,
    size: "4px",
    top: "78%",
  },
  {
    colorClass: "bg-amber-400 shadow-[0_0_8px_var(--color-amber-400)]",
    delay: "-4.6s",
    duration: "9.8s",
    id: 2,
    left: "16%",
    opacity: 0.4,
    size: "3px",
    top: "62%",
  },
  {
    colorClass: "bg-purple-400 shadow-[0_0_8px_var(--color-purple-400)]",
    delay: "-2.8s",
    duration: "11s",
    id: 3,
    left: "24%",
    opacity: 0.35,
    size: "5px",
    top: "86%",
  },
  {
    colorClass: "bg-accent-400 shadow-[0_0_8px_var(--color-accent-400)]",
    delay: "-6.1s",
    duration: "8s",
    id: 4,
    left: "34%",
    opacity: 0.4,
    size: "3px",
    top: "72%",
  },
  {
    colorClass: "bg-amber-400 shadow-[0_0_8px_var(--color-amber-400)]",
    delay: "-0.7s",
    duration: "10.4s",
    id: 5,
    left: "44%",
    opacity: 0.35,
    size: "4px",
    top: "90%",
  },
  {
    colorClass: "bg-purple-400 shadow-[0_0_8px_var(--color-purple-400)]",
    delay: "-3.9s",
    duration: "9.2s",
    id: 6,
    left: "53%",
    opacity: 0.4,
    size: "3px",
    top: "66%",
  },
  {
    colorClass: "bg-accent-400 shadow-[0_0_8px_var(--color-accent-400)]",
    delay: "-5.4s",
    duration: "11.5s",
    id: 7,
    left: "63%",
    opacity: 0.45,
    size: "4px",
    top: "82%",
  },
  {
    colorClass: "bg-amber-400 shadow-[0_0_8px_var(--color-amber-400)]",
    delay: "-2.1s",
    duration: "8.8s",
    id: 8,
    left: "72%",
    opacity: 0.35,
    size: "5px",
    top: "58%",
  },
  {
    colorClass: "bg-purple-400 shadow-[0_0_8px_var(--color-purple-400)]",
    delay: "-7.3s",
    duration: "10s",
    id: 9,
    left: "80%",
    opacity: 0.4,
    size: "3px",
    top: "88%",
  },
  {
    colorClass: "bg-accent-400 shadow-[0_0_8px_var(--color-accent-400)]",
    delay: "-3.1s",
    duration: "9.5s",
    id: 10,
    left: "87%",
    opacity: 0.45,
    size: "4px",
    top: "74%",
  },
  {
    colorClass: "bg-amber-400 shadow-[0_0_8px_var(--color-amber-400)]",
    delay: "-5.9s",
    duration: "10.8s",
    id: 11,
    left: "93%",
    opacity: 0.35,
    size: "3px",
    top: "64%",
  },
  {
    colorClass: "bg-purple-400 shadow-[0_0_8px_var(--color-purple-400)]",
    delay: "-4.2s",
    duration: "8.2s",
    id: 12,
    left: "12%",
    opacity: 0.4,
    size: "4px",
    top: "48%",
  },
];

function CornerCobweb({ corner }: { corner: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 size-28 text-text-muted opacity-20 sm:size-36 lg:size-44 ${
        corner === "left" ? "left-0" : "right-0 -scale-x-100"
      }`}
      data-testid="halloween-cobweb"
      fill="none"
      viewBox="0 0 160 160"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Radial anchor threads */}
      <path
        d="M0 0 L152 2 M0 0 L143 46 M0 0 L120 87 M0 0 L87 120 M0 0 L46 143 M0 0 L2 152"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.2"
      />
      {/* Concentric scalloped web rings */}
      <path
        d="M34 1 Q28 5 32 11 Q25 13 28 20 Q20 20 20 28 Q13 25 11 32 Q5 28 1 34"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1"
      />
      <path
        d="M66 1 Q54 9 63 20 Q49 25 53 39 Q39 39 39 53 Q25 49 20 63 Q9 54 1 66"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1"
      />
      <path
        d="M100 2 Q82 14 95 31 Q75 38 81 59 Q59 59 59 81 Q38 75 31 95 Q14 82 2 100"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1"
      />
      <path
        d="M134 2 Q110 18 127 41 Q100 51 108 79 Q79 79 79 108 Q51 100 41 127 Q18 110 2 134"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Renders subtle, non-blocking Halloween ambient visuals (corner cobwebs,
 * floating bats, and rising embers) whenever the active theme is "halloween".
 */
export default function HalloweenAmbience() {
  const { resolvedTheme } = useTheme();

  if (resolvedTheme !== "halloween") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      data-testid="halloween-ambience"
    >
      <CornerCobweb corner="left" />
      <CornerCobweb corner="right" />

      {BATS.map((bat) => (
        <svg
          aria-hidden="true"
          className={`absolute will-change-transform animate-halloween-bat-float ${bat.colorClass}`}
          data-testid="halloween-bat"
          fill="currentColor"
          key={bat.id}
          style={{
            animationDelay: bat.delay,
            animationDuration: bat.duration,
            height: "auto",
            left: bat.left,
            opacity: bat.opacity,
            top: bat.top,
            width: bat.width,
          }}
          viewBox="0 0 64 32"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M32 10 L34 6 L35.5 11 C42 6 53 4 62 9 C56 14 53 18 50 22 Q45 17 41 23 Q36 18 34 25 L32 27 L30 25 Q28 18 23 23 Q19 17 14 22 C11 18 8 14 2 9 C11 4 22 6 28.5 11 L30 6 Z" />
        </svg>
      ))}

      {EMBERS.map((ember) => (
        <span
          className={`absolute rounded-full will-change-transform animate-halloween-ember-rise ${ember.colorClass}`}
          data-testid="halloween-ember"
          key={ember.id}
          style={{
            animationDelay: ember.delay,
            animationDuration: ember.duration,
            height: ember.size,
            left: ember.left,
            opacity: ember.opacity,
            top: ember.top,
            width: ember.size,
          }}
        />
      ))}
    </div>
  );
}
