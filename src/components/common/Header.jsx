import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Header({ title, onBack }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header 
      className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-lg border-b border-zinc-800/50 px-4 py-4" 
      style={{ paddingTop: `calc(env(safe-area-inset-top) + 1rem)` }}
    >
      <div className="max-w-4xl mx-auto flex items-center justify-center relative">
        <button
          onClick={handleBack}
          className="absolute left-0 w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-700 transition-all select-none"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-white">{title}</h1>
      </div>
    </header>
  );
}