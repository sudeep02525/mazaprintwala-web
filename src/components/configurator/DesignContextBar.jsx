'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import { useConfiguratorStore } from '@/store/configuratorStore.js';
import { capitalize } from '@/lib/devkit';

const LABELS = {
  corners: 'Corners',
  paper: 'Paper',
  finish: 'Finish',
  size: 'Size',
  material: 'Material',
  shape: 'Shape',
  lamination: 'Lamination',
};

const pretty = (value) =>
  String(value || '')
    .replace(/[-_]/g, ' ')
    .split(' ')
    .map(capitalize)
    .join(' ');

/**
 * A one-line summary of what the customer has already chosen, so the options
 * picked on the product page do not disappear the moment the design step opens.
 * Reads straight from the configurator store, so it stays live in the studio too.
 */
export default function DesignContextBar({ className = '' }) {
  const { configuration, quantity, priceResult } = useConfiguratorStore();

  const entries = Object.entries(configuration || {}).filter(
    ([key, value]) => value !== undefined && value !== null && value !== '' && LABELS[key]
  );

  const unit = Number(priceResult?.finalUnitPrice || priceResult?.unitPrice || 0);
  const total = Number(priceResult?.totalPrice || (unit && quantity ? unit * quantity : 0));

  if (!quantity && entries.length === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-[11px] font-semibold text-[var(--text-muted)] ${className}`}
    >
      <span className="flex items-center gap-1 text-[var(--text-main)]">
        <Layers className="w-3.5 h-3.5 text-[#0082CA]" />
        Your selection
      </span>

      {entries.slice(0, 3).map(([key, value]) => (
        <span key={key}>
          {LABELS[key]}: <strong className="text-[var(--text-main)]">{pretty(value)}</strong>
        </span>
      ))}

      {quantity ? (
        <span>
          Qty: <strong className="text-[var(--text-main)]">{Number(quantity).toLocaleString('en-IN')}</strong>
        </span>
      ) : null}

      {total > 0 ? (
        <span className="ml-auto text-sm font-black text-[var(--text-main)]">
          ₹{total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          {unit > 0 && quantity ? (
            <span className="ml-1 text-[10px] font-semibold text-[var(--text-muted)]">
              (₹{unit.toFixed(2)} each)
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}
