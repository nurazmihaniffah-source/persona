'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { ColorSwatch } from '@/types/persona';

interface ColorSwatchCardProps {
  swatch: ColorSwatch;
  compact?: boolean;
}

export function ColorSwatchCard({ swatch, compact = false }: ColorSwatchCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(swatch.hex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Salin ${swatch.hex}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-espresso/12 bg-[#FCFBF8] text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-nude-deep"
    >
      <div
        className={`w-full transition-transform duration-300 group-hover:scale-[1.02] ${
          compact ? 'h-16' : 'h-24'
        }`}
        style={{ backgroundColor: swatch.hex }}
      />
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <p className="text-xs font-medium leading-snug text-charcoal">{swatch.name}</p>
          {!compact && swatch.usageNote && (
            <p className="mt-1 text-[11px] leading-relaxed text-muted">{swatch.usageNote}</p>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-muted">
          <span>{swatch.hex.toUpperCase()}</span>
          {copied ? (
            <Check className="h-3 w-3 text-espresso" />
          ) : (
            <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-70" />
          )}
        </div>
      </div>
    </button>
  );
}
