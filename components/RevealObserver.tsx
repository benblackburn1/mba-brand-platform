'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// PMR's section rise: elements with .reveal get .in when they enter the viewport. Reduced motion is handled in CSS.
const RevealObserver = () => {
  const path = usePathname();
  useEffect(() => {
    // Reduced motion: stop looping videos and show their poster frame instead.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll<HTMLVideoElement>('video[data-motion]').forEach((v) => { v.autoplay = false; v.pause(); v.removeAttribute('autoplay'); v.controls = true; });
    }
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.in)'));
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);
  return null;
};

export default RevealObserver;
