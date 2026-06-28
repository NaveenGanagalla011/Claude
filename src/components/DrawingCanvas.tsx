import React, { useRef, useState, useEffect } from 'react';
import { Square, Grid3X3, RotateCcw, Trash2, Edit2, Check, Download } from 'lucide-react';

interface DrawingCanvasProps {
  id: string;
  initialDataUrl?: string;
  onChange: (dataUrl: string) => void;
  placeholderText?: string;
}

export default function DrawingCanvas({
  id,
  initialDataUrl,
  onChange,
  placeholderText = "Sketch your design concept here..."
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#18181b'); // default zinc-900 (black)
  const [brushSize, setBrushSize] = useState(3);
  const [gridType, setGridType] = useState<'none' | 'ortho' | 'iso'>('none');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Initialize canvas with proper dimensions and initial content
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI displays
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Set brush options
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;

    // Load initial data if exists
    if (initialDataUrl && initialDataUrl !== 'none') {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, rect.width, rect.height);
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
        // Save initial state to history
        saveState();
      };
      img.src = initialDataUrl;
    } else {
      // Background white fill
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, rect.width, rect.height);
      saveState();
    }
  }, [id]);

  // Handle resizing
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const currentImg = canvas.toDataURL();
      const rect = canvas.getBoundingClientRect();
      
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;

      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = currentImg;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [color, brushSize]);

  // Update stroke styling when color or brush size changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
    }
  }, [color, brushSize]);

  const saveState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL();
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(dataUrl);
      return newHistory;
    });
    setHistoryIndex(prev => prev + 1);
    onChange(dataUrl);
  };

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCoordinates(e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveState();
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rect.width, rect.height);
    saveState();
  };

  const undo = () => {
    if (historyIndex <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();

    const prevIndex = historyIndex - 1;
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, rect.width, rect.height);
      ctx.drawImage(img, 0, 0, rect.width, rect.height);
      setHistoryIndex(prevIndex);
      onChange(history[prevIndex]);
    };
    img.src = history[prevIndex];
  };

  const colors = [
    { name: 'Graphite', hex: '#18181b' },     // Zinc-900
    { name: 'Blueprint Blue', hex: '#1e40af' }, // Blue-800
    { name: 'Sanguine Red', hex: '#991b1b' },   // Red-800
    { name: 'Verdigris Green', hex: '#065f46' }, // Emerald-800
    { name: 'Ochre Yellow', hex: '#854d0e' },   // Yellow-800
  ];

  const gridOverlays = {
    ortho: "repeating-linear-gradient(0deg, rgba(228,228,231,0.5) 0px, rgba(228,228,231,0.5) 1px, transparent 1px, transparent 24px), repeating-linear-gradient(90deg, rgba(228,228,231,0.5) 0px, rgba(228,228,231,0.5) 1px, transparent 1px, transparent 24px)",
    iso: "radial-gradient(circle, rgba(212,212,216,0.6) 1px, transparent 1px)"
  };

  const getGridStyle = () => {
    if (gridType === 'ortho') {
      return { backgroundImage: gridOverlays.ortho };
    } else if (gridType === 'iso') {
      return {
        backgroundImage: gridOverlays.iso,
        backgroundSize: '24px 24px',
        transform: 'rotate(30deg) scale(1.15)',
        width: '150%',
        height: '150%',
        left: '-25%',
        top: '-25%',
        position: 'absolute' as const,
        pointerEvents: 'none' as const
      };
    }
    return {};
  };

  return (
    <div ref={containerRef} className="flex flex-col border border-zinc-200 bg-white rounded-md overflow-hidden shadow-sm">
      {/* Tool Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-mono">
        {/* Colors */}
        <div className="flex items-center gap-1.5">
          {colors.map((c) => (
            <button
              key={c.hex}
              onClick={() => setColor(c.hex)}
              className={`group relative flex h-6 w-6 items-center justify-center rounded-full border border-zinc-200 transition-transform hover:scale-105`}
              style={{ backgroundColor: c.hex }}
              title={c.name}
            >
              {color === c.hex && (
                <Check className="h-3.5 w-3.5 text-white" />
              )}
            </button>
          ))}
        </div>

        {/* Brush Sizes */}
        <div className="flex items-center gap-2 border-l border-zinc-200 pl-3">
          <span className="text-zinc-500 font-sans">Line:</span>
          {[1, 3, 5, 8].map((size) => (
            <button
              key={size}
              onClick={() => setBrushSize(size)}
              className={`flex h-6 w-6 items-center justify-center rounded border transition-colors ${
                brushSize === size
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <span className="font-bold" style={{ fontSize: `${Math.max(10, size * 1.5)}px` }}>•</span>
            </button>
          ))}
        </div>

        {/* Grid Guides */}
        <div className="flex items-center gap-1 border-l border-zinc-200 pl-3">
          <button
            onClick={() => setGridType('none')}
            className={`px-2 py-1 rounded border transition-colors ${
              gridType === 'none' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white hover:bg-zinc-100'
            }`}
            title="Plain canvas"
          >
            Plain
          </button>
          <button
            onClick={() => setGridType('ortho')}
            className={`px-2 py-1 rounded border flex items-center gap-1 transition-colors ${
              gridType === 'ortho' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white hover:bg-zinc-100'
            }`}
            title="Orthographic Grid"
          >
            <Square className="h-3 w-3" /> Grid
          </button>
          <button
            onClick={() => setGridType('iso')}
            className={`px-2 py-1 rounded border flex items-center gap-1 transition-colors ${
              gridType === 'iso' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white hover:bg-zinc-100'
            }`}
            title="Isometric Dot Grid"
          >
            <Grid3X3 className="h-3 w-3" /> Iso
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 border-l border-zinc-200 pl-3 ml-auto">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="p-1 rounded border border-zinc-200 bg-white hover:bg-zinc-100 disabled:opacity-40 disabled:hover:bg-white"
            title="Undo stroke"
          >
            <RotateCcw className="h-3.5 w-3.5 text-zinc-600" />
          </button>
          <button
            onClick={clearCanvas}
            className="p-1 rounded border border-zinc-200 bg-white hover:bg-zinc-100 text-red-600 hover:text-red-700"
            title="Clear canvas"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Canvas Body Container */}
      <div className="relative h-64 md:h-80 w-full bg-white overflow-hidden select-none touch-none">
        {/* Ortho grid overlay */}
        {gridType === 'ortho' && (
          <div
            className="absolute inset-0 pointer-events-none transition-all duration-300"
            style={getGridStyle()}
          />
        )}

        {/* Iso grid overlay */}
        {gridType === 'iso' && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div style={getGridStyle()} />
          </div>
        )}

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full cursor-crosshair bg-transparent"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />

        {history.length <= 1 && (
          <div className="absolute top-4 left-4 pointer-events-none select-none font-sans text-xs text-zinc-400 flex items-center gap-1.5 bg-white/80 backdrop-blur-xs px-2 py-1 rounded">
            <Edit2 className="h-3 w-3" />
            {placeholderText}
          </div>
        )}
      </div>

      {/* Canvas Status info */}
      <div className="bg-zinc-50 px-3 py-1.5 border-t border-zinc-100 flex items-center justify-between text-[10px] font-mono text-zinc-400">
        <div>
          Brush: {brushSize}px | Color: {color}
        </div>
        <div>
          {gridType === 'none' ? 'No grid guidelines' : gridType === 'ortho' ? 'Orthographic 24px Grid' : 'Isometric 24px Dot Grid'}
        </div>
      </div>
    </div>
  );
}
