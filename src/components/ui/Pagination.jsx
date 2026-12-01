'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Shared numbered pagination control used by catalogue and category grids.
 */
export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  scrollToTop = true,
  className = '',
}) {
  if (totalPages <= 1) return null;

  const goTo = (page) => {
    const next = Math.max(1, Math.min(page, totalPages));
    if (next === currentPage) return;
    onPageChange(next);
    if (scrollToTop && typeof window !== 'undefined') {
      // Wait for React to commit the new page height before resetting scroll,
      // otherwise a shorter Page 2 interrupts smooth scrolling mid-flight.
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    }
  };

  return (
    <nav aria-label="Pagination" className={`flex items-center justify-center gap-2 flex-wrap ${className || 'mt-10'}`}>
      <button
        type="button"
        aria-label="Previous page"
        disabled={currentPage <= 1}
        onClick={() => goTo(currentPage - 1)}
        className="w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] flex items-center justify-center text-[var(--text-muted)] hover:border-[#0082CA] hover:text-[#0082CA] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {Array.from({ length: totalPages }).map((_, i) => {
        const page = i + 1;
        const isCurrent = currentPage === page;
        return (
          <button
            key={page}
            type="button"
            aria-label={`Page ${page}`}
            aria-current={isCurrent ? 'page' : undefined}
            onClick={() => goTo(page)}
            className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-colors cursor-pointer ${
              isCurrent
                ? 'bg-[#0082CA] text-white shadow-sm'
                : 'border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[#0082CA] hover:text-[#0082CA]'
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        aria-label="Next page"
        disabled={currentPage >= totalPages}
        onClick={() => goTo(currentPage + 1)}
        className="w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] flex items-center justify-center text-[var(--text-muted)] hover:border-[#0082CA] hover:text-[#0082CA] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
}
