'use client';

import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, AlertCircle } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (base64: string) => void;
  label: string;
  subLabel?: string;
  active?: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, label, subLabel, active }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setErrorMessage(null);
    
    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Invalid file type. Please upload PNG, JPG, or GIF.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      onFileSelect(result);
    };
    reader.readAsDataURL(file);
    
    // Reset input so the same file can be selected again if needed
    if (inputRef.current) inputRef.current.value = '';
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setErrorMessage(null);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    containerRef.current.style.setProperty('--x', `${x}px`);
    containerRef.current.style.setProperty('--y', `${y}px`);
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onMouseMove={handleMouseMove}
      className={`
        relative group cursor-pointer rounded-[2rem] p-8 sm:p-20 transition-all duration-500 ease-out
        flex flex-col items-center justify-center text-center min-h-[380px]
        active:scale-[0.99] overflow-hidden backdrop-blur-md
        ${errorMessage
          ? 'bg-red-500/5 ring-1 ring-red-500/20'
          : 'bg-slate-900/40 hover:bg-slate-900/60'
        }
      `}
    >
      {/* Interactive Border Spotlight */}
      <div 
        className="absolute inset-0 pointer-events-none rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: 'radial-gradient(600px circle at var(--x) var(--y), rgba(99, 102, 241, 0.1), transparent 40%)',
        }}
      ></div>
      <div 
        className={`absolute inset-0 pointer-events-none rounded-[2rem] border-2 border-dashed transition-colors duration-300 ${errorMessage ? 'border-red-500/30' : isDragging ? 'border-indigo-400' : 'border-slate-700/50'}`}
        style={{
            maskImage: 'radial-gradient(400px circle at var(--x) var(--y), black 100%, transparent 0)',
            WebkitMaskImage: 'radial-gradient(400px circle at var(--x) var(--y), black 100%, transparent 0)'
        }}
      ></div>
       {/* Base Border (dim) */}
       <div className={`absolute inset-0 pointer-events-none rounded-[2rem] border-2 border-dashed ${errorMessage ? 'border-red-500/10' : 'border-slate-800/50'}`}></div>

      {/* Animated Grid Background on Hover/Drag */}
      <div className={`absolute inset-0 bg-grid-white bg-[size:40px_40px] transition-opacity duration-700 pointer-events-none ${isDragging || active ? 'opacity-10' : 'opacity-0 group-hover:opacity-5'}`}></div>
      
      <input
        type="file"
        ref={inputRef}
        onChange={(e) => e.target.files && e.target.files[0] && handleFile(e.target.files[0])}
        className="hidden"
        accept="image/png, image/jpeg, image/gif"
      />
      
      <div className={`
        relative w-24 h-24 rounded-3xl mb-10 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:-rotate-3 shadow-2xl
        ${errorMessage
           ? 'bg-red-500/10 text-red-400 shadow-red-500/5 ring-1 ring-red-500/20'
           : active || isDragging
             ? 'bg-indigo-600 text-white shadow-indigo-500/30 ring-1 ring-indigo-400/50' 
             : 'bg-slate-800/80 text-slate-400 group-hover:bg-slate-800 group-hover:text-indigo-400 group-hover:shadow-black/50 ring-1 ring-white/5'}
      `}>
        {errorMessage ? <AlertCircle className="w-10 h-10" /> : active ? <ImageIcon className="w-10 h-10" /> : <Upload className="w-10 h-10" />}
        
        {/* Pulse Ring */}
        {!errorMessage && (
            <div className="absolute inset-0 rounded-3xl bg-indigo-400 opacity-0 group-hover:animate-ping pointer-events-none"></div>
        )}
      </div>
      
      <div className="space-y-4 relative z-10 max-w-md">
        <p className={`font-display font-bold text-3xl sm:text-4xl transition-colors tracking-tight ${errorMessage ? 'text-red-300' : active ? 'text-indigo-300' : 'text-slate-200 group-hover:text-white'}`}>
          {errorMessage || (active ? 'Artifact Selected' : label)}
        </p>
        
        {!errorMessage && subLabel && (
          <p className="text-lg font-light text-slate-500 group-hover:text-indigo-200/70 transition-colors">
            {subLabel}
          </p>
        )}
      </div>

      <div className={`mt-12 px-6 py-3 rounded-full text-xs font-bold tracking-widest uppercase border transition-all duration-500 font-mono ${
        errorMessage 
         ? 'hidden'
         : 'border-slate-800 bg-slate-900/50 text-slate-600 group-hover:border-indigo-500/20 group-hover:bg-indigo-500/10 group-hover:text-indigo-300'
      }`}>
        Maximum Size 10MB
      </div>
    </div>
  );
};

