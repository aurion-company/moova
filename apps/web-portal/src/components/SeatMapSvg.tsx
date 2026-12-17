"use client";

import { useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";

interface SeatMapSvgProps {
  selectedSeats: string[];
  onToggleSeat: (seatId: string) => void;
}

const SOLD_SEATS = new Set([
  "A3", "A4", "A5", "B6", "B7", "C2", "C3", "D8", "CAM-1", "CAM-4",
]);

const PLATEIA_A_ROWS = ["A", "B"];
const PLATEIA_B_ROWS = ["C", "D"];
const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const CAMAROTES = ["CAM-1", "CAM-2", "CAM-3", "CAM-4"];

export function SeatMapSvg({ selectedSeats, onToggleSeat }: SeatMapSvgProps) {
  const [zoom, setZoom] = useState(1);

  return (
    <div className="rounded-3xl border border-white/10 bg-[#141418] p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-base text-white">
            Mapa de Assentos Interativo
          </h3>
          <p className="text-xs text-zinc-400">
            Clique nas poltronas disponíveis para reservar seus lugares
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, z - 0.15))}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 cursor-pointer"
            aria-label="Diminuir zoom"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.4, z + 0.15))}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 cursor-pointer"
            aria-label="Aumentar zoom"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Área SVG com Zoom Suave */}
      <div className="overflow-auto rounded-2xl bg-[#0A0A0C] border border-white/5 p-4 flex justify-center">
        <svg
          viewBox="0 0 560 280"
          style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
          className="w-full max-w-[540px] transition-transform duration-300"
        >
          {/* Palco */}
          <path
            d="M 110 22 Q 280 5 450 22 L 430 48 Q 280 35 130 48 Z"
            fill="url(#stageGrad)"
            stroke="#7C3AED"
            strokeWidth="1.5"
          />
          <defs>
            <linearGradient id="stageGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#EC4899" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <text
            x="280"
            y="34"
            textAnchor="middle"
            fill="#FAFAFC"
            fontSize="11"
            fontWeight="bold"
            letterSpacing="3"
          >
            PALCO PRINCIPAL
          </text>

          {/* Plateia A */}
          <text x="280" y="72" textAnchor="middle" fill="#A1A1AA" fontSize="9">
            PLATEIA A
          </text>
          {PLATEIA_A_ROWS.map((row, rIdx) =>
            COLS.map((col, cIdx) => {
              const id = `${row}${col}`;
              const isSold = SOLD_SEATS.has(id);
              const isSelected = selectedSeats.includes(id);
              const x = 100 + cIdx * 38;
              const y = 85 + rIdx * 32;
              return (
                <g
                  key={id}
                  onClick={() => !isSold && onToggleSeat(id)}
                  className={isSold ? "cursor-not-allowed" : "cursor-pointer"}
                >
                  <rect
                    x={x}
                    y={y}
                    width="24"
                    height="22"
                    rx="6"
                    fill={
                      isSold
                        ? "#272730"
                        : isSelected
                          ? "#A3E635"
                          : "#1D1D24"
                    }
                    stroke={
                      isSold
                        ? "#3F3F46"
                        : isSelected
                          ? "#A3E635"
                          : "#7C3AED"
                    }
                    strokeWidth="1.5"
                  />
                  <text
                    x={x + 12}
                    y={y + 14}
                    textAnchor="middle"
                    fill={isSold ? "#52525B" : isSelected ? "#09090B" : "#E4E4E7"}
                    fontSize="8"
                    fontWeight="bold"
                  >
                    {id}
                  </text>
                </g>
              );
            })
          )}

          {/* Plateia B */}
          <text x="280" y="162" textAnchor="middle" fill="#A1A1AA" fontSize="9">
            PLATEIA B
          </text>
          {PLATEIA_B_ROWS.map((row, rIdx) =>
            COLS.map((col, cIdx) => {
              const id = `${row}${col}`;
              const isSold = SOLD_SEATS.has(id);
              const isSelected = selectedSeats.includes(id);
              const x = 100 + cIdx * 38;
              const y = 172 + rIdx * 32;
              return (
                <g
                  key={id}
                  onClick={() => !isSold && onToggleSeat(id)}
                  className={isSold ? "cursor-not-allowed" : "cursor-pointer"}
                >
                  <rect
                    x={x}
                    y={y}
                    width="24"
                    height="22"
                    rx="6"
                    fill={
                      isSold
                        ? "#272730"
                        : isSelected
                          ? "#A3E635"
                          : "#1D1D24"
                    }
                    stroke={
                      isSold
                        ? "#3F3F46"
                        : isSelected
                          ? "#A3E635"
                          : "#EC4899"
                    }
                    strokeWidth="1.5"
                  />
                  <text
                    x={x + 12}
                    y={y + 14}
                    textAnchor="middle"
                    fill={isSold ? "#52525B" : isSelected ? "#09090B" : "#E4E4E7"}
                    fontSize="8"
                    fontWeight="bold"
                  >
                    {id}
                  </text>
                </g>
              );
            })
          )}

          {/* Camarotes */}
          <text x="280" y="246" textAnchor="middle" fill="#FBBF24" fontSize="9">
            CAMAROTES VIP
          </text>
          {CAMAROTES.map((id, idx) => {
            const isSold = SOLD_SEATS.has(id);
            const isSelected = selectedSeats.includes(id);
            const x = 115 + idx * 90;
            return (
              <g
                key={id}
                onClick={() => !isSold && onToggleSeat(id)}
                className={isSold ? "cursor-not-allowed" : "cursor-pointer"}
              >
                <rect
                  x={x}
                  y="254"
                  width="64"
                  height="20"
                  rx="6"
                  fill={
                    isSold
                      ? "#272730"
                      : isSelected
                        ? "#A3E635"
                        : "#2E1065"
                  }
                  stroke={isSold ? "#3F3F46" : "#FBBF24"}
                  strokeWidth="1.2"
                />
                <text
                  x={x + 32}
                  y="267"
                  textAnchor="middle"
                  fill={isSold ? "#52525B" : isSelected ? "#09090B" : "#FDE68A"}
                  fontSize="8"
                  fontWeight="bold"
                >
                  {id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legenda */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#1D1D24] border border-violet-500" />
            Disponível
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-lime-400" />
            Selecionado ({selectedSeats.length})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#272730] border border-zinc-600" />
            Vendido
          </span>
        </div>
        {selectedSeats.length > 0 && (
          <span className="font-mono text-lime-300">
            Lugares: {selectedSeats.join(", ")}
          </span>
        )}
      </div>
    </div>
  );
}
