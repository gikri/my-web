import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { isMobile } from 'react-device-detect';

interface ProgressLoaderProps {
  progress: number;
  isReady?: boolean;
}

const ProgressLoader = ({ progress, isReady = false }: ProgressLoaderProps) => {
  const strokeWidth = 3;
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isDone = isReady || progress >= 100;

  useEffect(() => {
    if (isDone) {
      const timer = setTimeout(() => setIsCompleted(true), 800);
      return () => clearTimeout(timer);
    }
  }, [isDone]);

  if (isCompleted) return null;

  const clampedProgress = Math.max(0, Math.min(100, progress));

  const svgWidth = Math.max(0, windowSize.width - 16);
  const svgHeight = Math.max(0, windowSize.height - 16);

  const halfStroke = 1;
  const rectWidth = Math.max(0, svgWidth - strokeWidth);
  const rectHeight = Math.max(0, svgHeight - strokeWidth);

  const perimeter = rectWidth > 0 && rectHeight > 0 ? rectWidth * 2 + rectHeight * 2 : 0;
  const strokeDashoffset = perimeter - (perimeter * clampedProgress) / 100;

  if (svgWidth <= strokeWidth || svgHeight <= strokeWidth) {
    return null;
  }

  if (isMobile) {
    return (
      <div
        className="fixed top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none transition-opacity duration-700"
        style={{ opacity: isDone ? 0 : 1, zIndex: 50 }}
      >
        <div
          className="relative w-[100px] font-sans font-bold"
          style={{ fontSize: '0.6rem' }}
        >
          <div className="absolute w-[100px] bg-black opacity-30 h-[2px]" />
          <div
            className="absolute transition-all duration-300 ease-out"
            style={{
              height: '2px',
              width: `${clampedProgress}%`,
              backgroundColor: 'white',
            }}
          />
          <div className="mt-2 text-white">
            {`${clampedProgress.toFixed(0)}%`}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none transition-opacity duration-700"
      style={{ padding: '1rem', opacity: isDone ? 0 : 1, zIndex: 50 }}
    >
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ display: svgWidth > 0 && svgHeight > 0 ? 'block' : 'none' }}
      >
        <rect
          x={halfStroke}
          y={halfStroke}
          width={rectWidth}
          height={rectHeight}
          fill="none"
          strokeWidth={strokeWidth}
          stroke="rgba(0, 0, 0, 0.2)"
        />
        <rect
          x={halfStroke}
          y={halfStroke}
          width={rectWidth}
          height={rectHeight}
          fill="none"
          strokeWidth={strokeWidth}
          stroke="rgba(255, 255, 255, 0.7)"
          style={{
            strokeDasharray: perimeter,
            strokeDashoffset: strokeDashoffset,
            transition: 'stroke-dashoffset 0.3s ease-out',
          }}
        />
      </svg>
    </div>
  );
};

export default dynamic(() => Promise.resolve(ProgressLoader), { ssr: false });