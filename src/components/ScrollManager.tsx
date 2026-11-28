import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

interface ScrollManagerProps {
  /** Active view key inside the public portal route */
  activeView?: string;
  /** Optional ref to a primary scrollable layout container */
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  /** Whether a view transition skeleton/loader is currently active */
  isLoading?: boolean;
}

function resetScrollToTop(scrollContainerRef?: React.RefObject<HTMLElement | null>) {
  if (typeof window === 'undefined') return;

  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.documentElement.scrollLeft = 0;
  document.body.scrollTop = 0;
  document.body.scrollLeft = 0;

  if (scrollContainerRef?.current) {
    scrollContainerRef.current.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    scrollContainerRef.current.scrollTop = 0;
    scrollContainerRef.current.scrollLeft = 0;
  }

  document
    .querySelectorAll<HTMLElement>('main, [data-scroll-container="true"]')
    .forEach((container) => {
      if (container.scrollTop !== 0) {
        container.scrollTop = 0;
      }
      if (container.scrollLeft !== 0) {
        container.scrollLeft = 0;
      }
    });
}

function scrollToHashTarget(hash: string): boolean {
  if (typeof document === 'undefined' || !hash || hash === '#') return false;

  const rawId = hash.startsWith('#') ? hash.slice(1) : hash;
  let decodedId = rawId;
  try {
    decodedId = decodeURIComponent(rawId);
  } catch {
    decodedId = rawId;
  }

  let target: HTMLElement | null = document.getElementById(decodedId);
  if (!target) {
    try {
      target = document.querySelector<HTMLElement>(hash);
    } catch {
      target = null;
    }
  }

  if (target) {
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    return true;
  }

  return false;
}

export const ScrollManager: React.FC<ScrollManagerProps> = ({
  activeView,
  scrollContainerRef,
  isLoading = false
}) => {
  const { pathname, hash, key } = useLocation();
  const prevPathnameRef = useRef<string>(pathname);
  const prevViewRef = useRef<string | undefined>(activeView);
  const prevHashRef = useRef<string>(hash);
  const pendingTopResetRef = useRef<boolean>(false);

  // Disable native browser scroll restoration so Back/Forward history jumps cleanly to top
  useEffect(() => {
    if (typeof window === 'undefined' || !('scrollRestoration' in window.history)) {
      return;
    }

    const previousMode = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';

    return () => {
      window.history.scrollRestoration = previousMode;
    };
  }, []);

  // Reset scroll immediately on route pathname change, view change, or Back/Forward POP
  useLayoutEffect(() => {
    const pathnameChanged = prevPathnameRef.current !== pathname;
    const viewChanged = prevViewRef.current !== activeView;
    const hashCleared = prevHashRef.current !== '' && hash === '';

    prevPathnameRef.current = pathname;
    prevViewRef.current = activeView;
    prevHashRef.current = hash;

    let rafId: number | null = null;

    if (pathnameChanged || viewChanged) {
      pendingTopResetRef.current = true;
      resetScrollToTop(scrollContainerRef);
      rafId = window.requestAnimationFrame(() => {
        resetScrollToTop(scrollContainerRef);
      });
    } else if (hash && hash !== '#') {
      pendingTopResetRef.current = false;
      const found = scrollToHashTarget(hash);
      if (!found) {
        rafId = window.requestAnimationFrame(() => {
          scrollToHashTarget(hash);
        });
      }
    } else if (hashCleared) {
      pendingTopResetRef.current = false;
      resetScrollToTop(scrollContainerRef);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [pathname, hash, key, activeView, scrollContainerRef]);

  // Ensure scroll stays pinned to top after view-transition skeleton swaps to the new page
  useLayoutEffect(() => {
    if (!isLoading && pendingTopResetRef.current) {
      pendingTopResetRef.current = false;
      resetScrollToTop(scrollContainerRef);
      const rafId = window.requestAnimationFrame(() => {
        resetScrollToTop(scrollContainerRef);
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [isLoading, scrollContainerRef]);

  return null;
};

export default ScrollManager;
