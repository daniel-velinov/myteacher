"use client";

import { useEffect, useRef } from "react";
import owl from "@/app/icon.svg";

const eyes = [
  { side: "left", eyeX: 200, pupilX: 206 },
  { side: "right", eyeX: 312, pupilX: 306 },
] as const;
const eyeY = 250;
const pupilY = 256;
const maxOffset = 20;

export function HomeOwl() {
  const illustration = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = illustration.current;
    if (!svg) return;

    const pupils = svg.querySelectorAll<SVGUseElement>(".home-owl-pupil");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: DOMPoint | null = null;
    let frame = 0;

    function updateGaze() {
      frame = 0;
      const screenTransform = svg?.getScreenCTM();
      if (!pointer || !screenTransform) return;

      const cursor = pointer.matrixTransform(screenTransform.inverse());
      eyes.forEach(({ eyeX, pupilX }, index) => {
        const x = cursor.x - eyeX;
        const y = cursor.y - eyeY;
        const reach = Math.min(1 / 8, maxOffset / Math.hypot(x, y));
        pupils[index].style.transform = `translate(${eyeX - pupilX + x * reach}px, ${eyeY - pupilY + y * reach}px)`;
      });
    }

    function scheduleGaze() {
      if (pointer && !frame) frame = requestAnimationFrame(updateGaze);
    }

    function followPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      pointer = new DOMPoint(event.clientX, event.clientY);
      scheduleGaze();
    }

    function resetGaze() {
      pointer = null;
      cancelAnimationFrame(frame);
      frame = 0;
      pupils.forEach((pupil) => { pupil.style.transform = ""; });
    }

    window.addEventListener("pointermove", followPointer, { passive: true });
    window.addEventListener("scroll", scheduleGaze, { passive: true });
    window.addEventListener("resize", scheduleGaze);
    window.addEventListener("blur", resetGaze);
    document.documentElement.addEventListener("pointerleave", resetGaze);
    reducedMotion.addEventListener("change", resetGaze);
    return () => {
      window.removeEventListener("pointermove", followPointer);
      window.removeEventListener("scroll", scheduleGaze);
      window.removeEventListener("resize", scheduleGaze);
      window.removeEventListener("blur", resetGaze);
      document.documentElement.removeEventListener("pointerleave", resetGaze);
      reducedMotion.removeEventListener("change", resetGaze);
      resetGaze();
    };
  }, []);

  return (
    <svg className="home-owl" ref={illustration} viewBox="0 0 512 512" aria-hidden="true">
      <use href={`${owl.src}#owl-badge`} />
      <use href={`${owl.src}#owl-body`} />
      <use href={`${owl.src}#owl-left-wing`} />
      <use href={`${owl.src}#owl-right-wing`} />
      <use href={`${owl.src}#owl-book`} />
      <use href={`${owl.src}#owl-eye-whites`} />
      {eyes.map(({ side }) => <use className="home-owl-pupil" key={side} href={`${owl.src}#owl-${side}-pupil`} />)}
      <use href={`${owl.src}#owl-face-details`} />
    </svg>
  );
}
