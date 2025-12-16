import React, { useState, useRef, useEffect } from 'react';
import { Download } from 'lucide-react';
import { Button } from './Button';

interface ComparisonViewProps {
  original: string;
  restored: string;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ original, restored }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = () => setIsResizing(true);
  const handleMouseUp = () => setIsResizing(false);

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isResizing || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const position = ((x - rect.left) / rect.width) * 100;

    setSliderPosition(Math.min(Math.max(position, 0), 100));
  };

  useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchend', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  const handleDownload = async () => {
    try {
      // Use Blob for more reliable download of large images
      const response = await fetch(restored);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `somalipin-restored-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Download failed", e);
      // Fallback method
      const link = document.createElement('a');
      link.href = restored;
      link.download = `somalipin-restored-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div 
        ref={containerRef}
        className="relative w-full h-[600px] select-none rounded-2xl overflow-hidden border border-gray-800 shadow-2xl bg-black"
        onMouseMove={handleMouseMove}
        onTouchMove={handleMouseMove}
      >
        {/* Restored Image (Background) */}
        <div className="absolute inset-0">
          <img 
            src={restored} 
            alt="Restored" 
            className="w-full h-full object-contain" 
            draggable={false}
          />
          <div className="absolute top-4 right-4 bg-amber-500/90 text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-md">
            Modernized
          </div>
        </div>

        {/* Original Image (Foreground - Clipped) */}
        <div 
          className="absolute inset-0 overflow-hidden border-r-2 border-amber-400/50 bg-black"
          style={{ width: `${sliderPosition}%` }}
        >
          <img 
            src={original} 
            alt="Original" 
            className="w-full h-full object-contain" 
            style={{ 
                // We force the image to be the full width of the container
                width: containerRef.current?.offsetWidth,
                height: containerRef.current?.offsetHeight,
                maxWidth: 'none'
            }} 
            draggable={false}
          />
           <div className="absolute top-4 left-4 bg-black/60 text-white border border-white/20 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-md">
            Original
          </div>
        </div>

        {/* Slider Handle */}
        <div 
          className="absolute inset-y-0 cursor-ew-resize flex items-center justify-center w-10 -ml-5 z-20 group"
          style={{ left: `${sliderPosition}%` }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
        >
          <div className="w-0.5 h-full bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.5)]"></div>
          <div className="absolute w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center shadow-lg border-2 border-white transform group-hover:scale-110 transition-transform">
            <svg className="w-5 h-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" transform="rotate(90 12 12)" />
            </svg>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          onClick={handleDownload}
          variant="primary"
          className="px-8 py-4 text-lg shadow-amber-500/20 shadow-xl"
        >
          <Download size={20} className="mr-2" />
          Download Modernized Portrait
        </Button>
      </div>
    </div>
  );
};