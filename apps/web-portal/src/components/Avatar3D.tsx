"use client";

import { useId } from "react";

export type Avatar3DHair = "short" | "long" | "curly" | "bun" | "cap";

export interface Avatar3DProps {
  /** Cor da pele (base). O realce e a sombra são derivados por gradiente. */
  skin: string;
  hair: string;
  shirt: string;
  hairStyle?: Avatar3DHair;
  /** Olhos de coração (cena de match) */
  loved?: boolean;
  className?: string;
  title?: string;
}

/**
 * Avatar em SVG com acabamento "clay 3D": esfera de cabeça com luz no canto
 * superior esquerdo, ombros com degradê e sombra de contato no chão.
 * Sem imagens externas, escala sem perda e pesa poucos bytes.
 */
export function Avatar3D({
  skin,
  hair,
  shirt,
  hairStyle = "short",
  loved = false,
  className,
  title,
}: Avatar3DProps) {
  const uid = useId().replace(/:/g, "");
  const head = `h${uid}`;
  const body = `b${uid}`;
  const hairG = `r${uid}`;
  const floor = `f${uid}`;
  const gloss = `g${uid}`;

  return (
    <svg
      viewBox="0 0 100 120"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={head} cx="0.35" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.35" stopColor={skin} />
          <stop offset="1" stopColor={skin} />
        </radialGradient>
        <linearGradient id={body} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="0.4" stopColor={shirt} />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={hairG} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.5" stopColor={hair} />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={floor} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={gloss} cx="0.3" cy="0.25" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* sombra de contato */}
      <ellipse cx="50" cy="113" rx="32" ry="6" fill={`url(#${floor})`} />

      {/* cabelo de trás (longo / coque) */}
      {hairStyle === "long" && (
        <path
          d="M22 46C18 22 36 10 52 12c20 0 32 16 26 48-2 11-8 16-12 11V48C60 32 40 32 34 48v23c-4 5-10 0-12-11z"
          fill={`url(#${hairG})`}
        />
      )}
      {hairStyle === "bun" && (
        <circle cx="50" cy="12" r="11" fill={`url(#${hairG})`} />
      )}

      {/* ombros */}
      <path
        d="M12 114C12 86 28 74 50 74s38 12 38 40z"
        fill={`url(#${body})`}
      />
      {/* pescoço */}
      <rect x="43" y="62" width="14" height="16" rx="6" fill={skin} />
      <rect x="43" y="62" width="14" height="16" rx="6" fill="#000" opacity="0.12" />

      {/* orelhas */}
      <circle cx="24.5" cy="47" r="5" fill={skin} />
      <circle cx="75.5" cy="47" r="5" fill={skin} />

      {/* cabeça */}
      <circle cx="50" cy="45" r="26" fill={`url(#${head})`} />

      {/* cabelo da frente */}
      {(hairStyle === "short" || hairStyle === "bun") && (
        <path
          d="M24 44C21 22 38 13 52 14c17 0 28 14 24 30-4-9-12-15-26-15-13 0-22 6-26 15z"
          fill={`url(#${hairG})`}
        />
      )}
      {hairStyle === "long" && (
        <path
          d="M25 42C25 22 40 14 52 15c15 1 25 12 23 28-5-9-13-13-24-13-12 0-21 4-26 12z"
          fill={`url(#${hairG})`}
        />
      )}
      {hairStyle === "curly" && (
        <g fill={`url(#${hairG})`}>
          <circle cx="30" cy="27" r="10" />
          <circle cx="42" cy="19" r="11" />
          <circle cx="56" cy="18" r="11" />
          <circle cx="69" cy="26" r="10" />
          <circle cx="24" cy="40" r="7" />
          <circle cx="76" cy="40" r="7" />
        </g>
      )}
      {hairStyle === "cap" && (
        <g>
          <path
            d="M23 40C22 20 38 12 50 12s28 8 27 28z"
            fill={shirt}
          />
          <path
            d="M23 40C22 20 38 12 50 12s28 8 27 28z"
            fill={`url(#${body})`}
          />
          <path d="M44 38c12-2 30-2 40 6-14 2-28 0-40-6z" fill="#000" opacity="0.28" />
        </g>
      )}

      {/* rosto */}
      {loved ? (
        <g fill="#e11d74">
          <path d="M36.5 47c-2.4-2.2-5.5.4-3.4 3l3.4 3.2 3.4-3.2c2.1-2.6-1-5.2-3.4-3z" />
          <path d="M63.5 47c-2.4-2.2-5.5.4-3.4 3l3.4 3.2 3.4-3.2c2.1-2.6-1-5.2-3.4-3z" />
        </g>
      ) : (
        <g fill="#1c1220">
          <ellipse cx="40" cy="48" rx="2.6" ry="3.3" />
          <ellipse cx="60" cy="48" rx="2.6" ry="3.3" />
          <circle cx="40.9" cy="46.8" r="0.9" fill="#fff" />
          <circle cx="60.9" cy="46.8" r="0.9" fill="#fff" />
        </g>
      )}
      <circle cx="33" cy="56" r="4" fill="#ff6b81" opacity="0.22" />
      <circle cx="67" cy="56" r="4" fill="#ff6b81" opacity="0.22" />
      <path
        d="M42.5 57c4.5 5 10.5 5 15 0"
        fill="none"
        stroke="#1c1220"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* brilho */}
      <ellipse cx="38" cy="30" rx="13" ry="8" fill={`url(#${gloss})`} />
    </svg>
  );
}

/** Elenco fixo da demo (nomes vêm de minha-galera-demo.json) */
export const GALERA_CAST: Record<
  string,
  Pick<Avatar3DProps, "skin" | "hair" | "shirt" | "hairStyle">
> = {
  Ana: { skin: "#f1c27d", hair: "#3b2314", shirt: "#963ebf", hairStyle: "long" },
  Lucas: { skin: "#8d5a3c", hair: "#16110e", shirt: "#0f766e", hairStyle: "short" },
  Mari: { skin: "#e8b48f", hair: "#b4472b", shirt: "#d6336c", hairStyle: "bun" },
  Pedro: { skin: "#c68e63", hair: "#2b2118", shirt: "#c29c3a", hairStyle: "cap" },
  "Ana Clara": { skin: "#f1c27d", hair: "#3b2314", shirt: "#963ebf", hairStyle: "long" },
  "Rafael S.": { skin: "#8d5a3c", hair: "#16110e", shirt: "#334155", hairStyle: "curly" },
};
