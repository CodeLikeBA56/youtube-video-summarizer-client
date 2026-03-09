import { Button } from './ui/button';
import React, { useState } from 'react';
import AppRouter from '../router/AppRouter';
import { Toaster } from "@/components/ui/sonner";
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SIDEBAR_WIDTH = 400; // px — corresponds to w-[420px]

const Sidebar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <>
      {/* 
        Toggle tab — always visible on the right edge.
        When the sidebar is open we shift it left by the sidebar width so it 
        stays attached to the LEFT edge of the panel instead of disappearing under it.
      */}
      <Button
        variant="default"
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          // Shift the button left when open so it's always accessible
          right: isOpen ? `${SIDEBAR_WIDTH}px` : '0px',
          transition: 'right 300ms ease-in-out',
        }}
        className="fixed top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white px-1.5 py-6 rounded-l-md rounded-r-none shadow-lg z-[2147483647] pointer-events-auto flex items-center justify-center cursor-pointer"
        aria-label="Toggle Sidebar"
      >
        {isOpen ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </Button>

      {/* Sidebar Panel */}
      <div
        style={{ width: `${SIDEBAR_WIDTH}px` }}
        className={`fixed top-0 right-0 h-full bg-white shadow-2xl overflow-hidden transform transition-transform duration-300 ease-in-out z-[2147483646] pointer-events-auto flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 bg-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            {/* Logo / brand mark */}
            <span className="h-7 w-7 rounded-md bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              YT
            </span>
            <h2 className="text-base font-semibold text-gray-800 tracking-tight">YT Transcript Summarizer</h2>
          </div>
        </div>

        {/* Routed content */}
        <div className="flex-1 overflow-y-auto bg-slate-50">
          <AppRouter />
          <Toaster position="top-center" richColors />
        </div>
      </div>
    </>
  );
};

export default Sidebar;
