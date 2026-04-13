import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface TrailDot {
  x: number;
  y: number;
  id: number;
}

export default function AnimatedCursor() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 700 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  const [trail, setTrail] = useState<TrailDot[]>([]);
  const [isHovering, setIsHovering] = useState(false);
  const [cursorSize, setCursorSize] = useState(30);

  useEffect(() => {
    let trailId = 0;

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX - 15);
      cursorY.set(e.clientY - 15);

      setTrail((prev) => {
        const newTrail = [
          ...prev,
          { x: e.clientX - 3, y: e.clientY - 3, id: trailId++ },
        ].slice(-8);
        return newTrail;
      });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.tagName === 'INPUT' ||
        target.closest('button') ||
        target.closest('a') ||
        target.classList.contains('card') ||
        target.classList.contains('interactive')
      ) {
        setIsHovering(true);
        setCursorSize(45);
      } else {
        setIsHovering(false);
        setCursorSize(30);
      }
    };

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [cursorX, cursorY]);

  return (
    <>
      <motion.div
        className="cursor-glow pointer-events-none fixed z-50 rounded-full"
        style={{
          left: cursorXSpring,
          top: cursorYSpring,
          width: cursorSize,
          height: cursorSize,
          background: isHovering
            ? 'radial-gradient(circle, rgba(57,255,20,0.6) 0%, rgba(57,255,20,0.1) 70%, transparent 100%)'
            : 'radial-gradient(circle, rgba(57,255,20,0.4) 0%, rgba(57,255,20,0.05) 70%, transparent 100%)',
          mixBlendMode: 'screen',
          transition: 'width 0.2s, height 0.2s, background 0.2s',
        }}
      />
      {trail.map((dot) => (
        <motion.div
          key={dot.id}
          className="pointer-events-none fixed z-40 rounded-full bg-[#39ff14]"
          initial={{ opacity: 0.6, scale: 1 }}
          animate={{ opacity: 0, scale: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            left: dot.x,
            top: dot.y,
            width: 6,
            height: 6,
          }}
        />
      ))}
    </>
  );
}