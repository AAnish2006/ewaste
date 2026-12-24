import React from 'react';
import { MapPin, Navigation, Truck } from 'lucide-react';
import { IndianCity } from '../../types';

interface SimulatedMapProps {
  city: IndianCity;
  originLabel?: string;
  destinationLabel?: string;
  markers?: { label: string; x: number; y: number; active?: boolean }[];
  heightClass?: string;
}

export const SimulatedMap: React.FC<SimulatedMapProps> = ({
  city,
  originLabel = 'Pickup Point',
  destinationLabel = 'Partner Hub',
  markers,
  heightClass = 'h-64',
}) => {
  const defaultMarkers = markers ?? [
    { label: destinationLabel, x: 24, y: 66 },
    { label: originLabel, x: 76, y: 34, active: true },
  ];

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-[#EEF3F1] border border-slate-200/80 select-none`}
      aria-label={`Simulated map view of ${city}`}
    >
      {/* Stylized vector road grid (offline, zero external API) */}
      <svg
        viewBox="0 0 800 320"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id="cityGrid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#DDE7E2" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="800" height="320" fill="#EFF4F2" />
        <rect width="800" height="320" fill="url(#cityGrid)" />

        {/* Green park blocks */}
        <rect x="70" y="45" width="110" height="75" rx="14" fill="#D1EAE0" />
        <rect x="520" y="185" width="145" height="90" rx="16" fill="#D1EAE0" />
        <circle cx="380" cy="80" r="34" fill="#DCEFE7" />

        {/* Major arterial roads */}
        <path
          d="M -10 210 Q 210 185 410 155 T 820 95"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="12"
        />
        <path
          d="M 160 -10 L 210 330"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="10"
        />
        <path
          d="M 480 -10 Q 455 150 490 330"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="9"
        />
        <path
          d="M -10 90 Q 340 135 820 215"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="8"
        />

        {/* Simulated route arc */}
        <path
          d="M 192 211 C 290 120, 460 190, 608 109"
          fill="none"
          stroke="#059669"
          strokeWidth="3.5"
          strokeDasharray="8 6"
          strokeLinecap="round"
        />
      </svg>

      {/* Positioned marker labels */}
      {defaultMarkers.map((m, idx) => (
        <div
          key={idx}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
          style={{ left: `${m.x}%`, top: `${m.y}%` }}
        >
          <div
            className={`px-2.5 py-1 rounded-lg text-xs font-medium shadow-sm whitespace-nowrap ${
              m.active
                ? 'bg-[#064E3B] text-white'
                : 'bg-white text-[#111827] border border-slate-200'
            }`}
          >
            {m.label}
          </div>
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center shadow-md ${
              m.active ? 'bg-[#059669] text-white' : 'bg-white text-[#059669] border border-emerald-200'
            }`}
          >
            {m.active ? (
              <MapPin className="w-4 h-4" />
            ) : (
              <Truck className="w-3.5 h-3.5" />
            )}
          </div>
        </div>
      ))}

      <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-600 flex items-center gap-1.5">
        <Navigation className="w-3.5 h-3.5 text-[#059669]" />
        <span>{city} · Simulated route preview</span>
      </div>
    </div>
  );
};
