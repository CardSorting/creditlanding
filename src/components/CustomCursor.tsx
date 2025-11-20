import { useEffect, useRef, useState } from "react";

type CursorType = "default" | "hover" | "click" | "drag" | "text" | "loading" | "link" | "button";

interface CustomCursorProps {
  enabled?: boolean;
}

export function CustomCursor({ enabled = true }: CustomCursorProps) {
  const cursorInnerRef = useRef<HTMLDivElement>(null);
  const cursorOuterRef = useRef<HTMLDivElement>(null);
  const cursorTrailRef = useRef<HTMLDivElement>(null);
  const [cursorType, setCursorType] = useState<CursorType>("default");
  const [isVisible, setIsVisible] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const mousePosition = useRef({ x: 0, y: 0 });
  const cursorPosition = useRef({ x: 0, y: 0 });
  const trailPositions = useRef<Array<{ x: number; y: number; time: number }>>([]);
  const animationFrameRef = useRef<number>();
  const magneticElementRef = useRef<HTMLElement | null>(null);
  const magneticRectRef = useRef<{ centerX: number; centerY: number; width: number; height: number } | null>(null);
  const cursorTypeRef = useRef<CursorType>("default");
  const lastCursorTypeCheck = useRef(0);
  const lastTrailUpdate = useRef(0);

  useEffect(() => {
    // Check if device supports fine pointer (mouse) and hover
    const isTouchDevice = typeof window !== 'undefined' && (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      (navigator as any).msMaxTouchPoints > 0 ||
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    );
    
    // Disable on touch devices
    if (!enabled || isTouchDevice) return;

    const updateCursorType = (element: HTMLElement | null): CursorType => {
      if (!element) return "default";
      
      const computedStyle = window.getComputedStyle(element);
      
      // Check for interactive elements
      if (element.closest("button, [role='button'], .btn, button[type='button'], button[type='submit']")) {
        return "button";
      }
      
      if (element.closest("a, [role='link'], [href]")) {
        return "link";
      }
      
      if (element.closest("input, textarea, [contenteditable='true'], [role='textbox']")) {
        return "text";
      }
      
      if (element.closest("[draggable='true'], .draggable")) {
        return "drag";
      }
      
      if (element.closest(".loading, [aria-busy='true']")) {
        return "loading";
      }
      
      // Check for hoverable elements
      if (
        element.closest("button, a, [role='button'], [role='link'], .cursor-pointer, [onclick], [onMouseDown]") ||
        computedStyle.cursor === "pointer" ||
        element.style.cursor === "pointer"
      ) {
        return "hover";
      }
      
      return "default";
    };

    const handleMouseMove = (e: MouseEvent) => {
      mousePosition.current = { x: e.clientX, y: e.clientY };
      setIsVisible(true);
      
      // Throttle expensive operations (cursor type detection)
      const now = performance.now();
      if (now - lastCursorTypeCheck.current > 50) { // Check every 50ms instead of every mousemove
        lastCursorTypeCheck.current = now;
        
        // Update cursor type based on element under cursor
        const element = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement;
        const newCursorType = updateCursorType(element);
        
        if (newCursorType !== cursorTypeRef.current) {
          cursorTypeRef.current = newCursorType;
          setCursorType(newCursorType);
        }
        
        // Check for magnetic elements and cache rect
        const magneticElement = element?.closest("button, a, .magnetic, [role='button'], [role='link']") as HTMLElement;
        magneticElementRef.current = magneticElement;
        
        // Cache magnetic element rect to avoid getBoundingClientRect every frame
        if (magneticElement) {
          const rect = magneticElement.getBoundingClientRect();
          magneticRectRef.current = {
            centerX: rect.left + rect.width / 2,
            centerY: rect.top + rect.height / 2,
            width: rect.width,
            height: rect.height,
          };
        } else {
          magneticRectRef.current = null;
        }
      }
      
      // Add to trail (throttled for performance)
      const lastTrailTime = trailPositions.current[trailPositions.current.length - 1]?.time || 0;
      if (now - lastTrailTime > 20) { // ~50fps for trail
        trailPositions.current.push({
          x: e.clientX,
          y: e.clientY,
          time: now,
        });
        
        // Keep only last 6 trail positions (reduced from 8)
        if (trailPositions.current.length > 6) {
          trailPositions.current.shift();
        }
      }
      
      // Remove old trail positions (older than 120ms)
      trailPositions.current = trailPositions.current.filter(
        (pos) => now - pos.time < 120
      );
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseDown = () => {
      setIsClicking(true);
      setCursorType("click");
    };

    const handleMouseUp = () => {
      setIsClicking(false);
    };

    const handleDragStart = () => {
      setIsDragging(true);
      setCursorType("drag");
    };

    const handleDragEnd = () => {
      setIsDragging(false);
    };

    // Smooth cursor animation with magnetic effect - optimized
    const animateCursor = () => {
      if (!cursorInnerRef.current || !cursorOuterRef.current) {
        animationFrameRef.current = requestAnimationFrame(animateCursor);
        return;
      }

      const { x: mouseX, y: mouseY } = mousePosition.current;
      const { x: cursorX, y: cursorY } = cursorPosition.current;
      const currentType = cursorTypeRef.current;

      // Calculate magnetic effect using cached rect (much faster)
      let targetX = mouseX;
      let targetY = mouseY;
      const magneticStrength = 0.25; // Slightly reduced for smoother feel
      const magneticRadius = 80;

      if (magneticRectRef.current) {
        const { centerX, centerY } = magneticRectRef.current;
        const dx = mouseX - centerX;
        const dy = mouseY - centerY;
        const distanceSquared = dx * dx + dy * dy; // Avoid sqrt for performance
        
        if (distanceSquared < magneticRadius * magneticRadius) {
          const distance = Math.sqrt(distanceSquared);
          const force = (1 - distance / magneticRadius) * magneticStrength;
          targetX = mouseX + (centerX - mouseX) * force;
          targetY = mouseY + (centerY - mouseY) * force;
        }
      }

      // Optimized interpolation speeds
      const isInteractive = currentType === "hover" || currentType === "button" || currentType === "link";
      const outerSpeed = isInteractive ? 0.25 : 0.18; // Increased for faster response
      const innerSpeed = isInteractive ? 0.6 : 0.5; // Increased for faster response

      // Smooth interpolation
      const newOuterX = cursorX + (targetX - cursorX) * outerSpeed;
      const newOuterY = cursorY + (targetY - cursorY) * outerSpeed;
      const newInnerX = cursorX + (targetX - cursorX) * innerSpeed;
      const newInnerY = cursorY + (targetY - cursorY) * innerSpeed;

      cursorPosition.current = { x: newOuterX, y: newOuterY };

      // Use transform3d for hardware acceleration and combine transforms
      cursorOuterRef.current.style.transform = `translate3d(${newOuterX}px, ${newOuterY}px, 0) translate(-50%, -50%)`;
      cursorInnerRef.current.style.transform = `translate3d(${newInnerX}px, ${newInnerY}px, 0) translate(-50%, -50%)`;

      // Throttle trail updates (every 2 frames)
      const now = performance.now();
      if (now - lastTrailUpdate.current > 32) { // ~30fps for trail
        lastTrailUpdate.current = now;
        
        if (cursorTrailRef.current && trailPositions.current.length > 0) {
          const trailElements = cursorTrailRef.current.children;
          const trailLength = trailPositions.current.length;
          
          // Batch DOM updates
          for (let i = 0; i < trailLength && i < trailElements.length; i++) {
            const pos = trailPositions.current[i];
            const element = trailElements[i] as HTMLElement;
            if (element) {
              const progress = (i + 1) / trailLength;
              const opacity = progress * 0.35;
              const size = 3 + progress * 1.5;
              
              // Combine all style updates
              element.style.cssText = `
                transform: translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%);
                opacity: ${opacity};
                width: ${size}px;
                height: ${size}px;
              `;
            }
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(animateCursor);
    };

    // Hide default cursor
    document.body.style.cursor = "none";
    
    // Start animation loop
    animationFrameRef.current = requestAnimationFrame(animateCursor);

    // Event listeners with passive option for better performance
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseenter", handleMouseEnter, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    document.addEventListener("dragstart", handleDragStart, { passive: true });
    document.addEventListener("dragend", handleDragEnd, { passive: true });

    return () => {
      document.body.style.cursor = "";
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("dragend", handleDragEnd);
    };
  }, [enabled]);

  // Create trail elements
  useEffect(() => {
    if (!enabled) return;
    
    // Check if device supports fine pointer
    const isTouchDevice = typeof window !== 'undefined' && (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    );
    
    if (isTouchDevice || !cursorTrailRef.current) return;
    
    // Create 6 trail elements (reduced for better performance)
    for (let i = 0; i < 6; i++) {
      const trailDot = document.createElement("div");
      trailDot.className = "cursor-trail-dot";
      cursorTrailRef.current.appendChild(trailDot);
    }
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Trail container */}
      <div ref={cursorTrailRef} className="cursor-trail-container" />
      
      {/* Outer cursor ring */}
      <div
        ref={cursorOuterRef}
        className={`custom-cursor custom-cursor-outer custom-cursor-${cursorType} ${isVisible ? "visible" : ""} ${isClicking ? "clicking" : ""} ${isDragging ? "dragging" : ""}`}
      />
      
      {/* Inner cursor dot */}
      <div
        ref={cursorInnerRef}
        className={`custom-cursor custom-cursor-inner custom-cursor-${cursorType} ${isVisible ? "visible" : ""} ${isClicking ? "clicking" : ""} ${isDragging ? "dragging" : ""}`}
      />
    </>
  );
}

