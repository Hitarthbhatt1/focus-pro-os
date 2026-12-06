import React, { useEffect, useRef } from 'react';

const RainBackground = () => {
  return (
    <div className="absolute inset-0 bg-slate-900 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(55,65,81,0.5),rgba(15,23,42,1))]" />
      {Array.from({ length: 150 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-px h-16 bg-blue-400/30 animate-rain"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDuration: `${0.5 + Math.random() * 0.5}s`,
            animationDelay: `${Math.random() * 2}s`
          }}
        />
      ))}
    </div>
  );
};

const NightSkyBackground = () => {
  return (
    <div className="absolute inset-0 bg-slate-950 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(30,27,75,0.8),transparent_80%)]" />
      {Array.from({ length: 200 }).map((_, i) => (
        <div
          key={i}
          className="absolute bg-white rounded-full animate-twinkle"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${Math.random() * 3}px`,
            height: `${Math.random() * 3}px`,
            opacity: Math.random() * 0.8 + 0.2,
            animationDuration: `${2 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 5}s`
          }}
        />
      ))}
    </div>
  );
};

const FireplaceBackground = () => {
  return (
    <div className="absolute inset-0 bg-neutral-950 overflow-hidden">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-[radial-gradient(ellipse_at_bottom,rgba(234,88,12,0.4),transparent_60%)] animate-pulse shadow-orange-500/20" style={{ animationDuration: '3s' }} />
      {Array.from({ length: 40 }).map((_, i) => (
        <div
          key={i}
          className="absolute bottom-0 bg-orange-500/60 rounded-full animate-embers"
          style={{
            left: `${40 + Math.random() * 20}%`,
            width: `${2 + Math.random() * 6}px`,
            height: `${2 + Math.random() * 6}px`,
            animationDuration: `${3 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 5}s`
          }}
        />
      ))}
    </div>
  );
};

const ForestBackground = () => {
  return (
    <div className="absolute inset-0 bg-[#0f172a] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.15),transparent_70%)]" />
      {/* Sun rays through trees abstract */}
      <div className="absolute top-[-20%] right-[-10%] w-[80%] h-[150%] bg-[#10b981] opacity-5 origin-top-right rotate-45 blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute top-[0%] left-[-10%] w-[60%] h-[150%] bg-[#059669] opacity-5 origin-top-left -rotate-12 blur-3xl animate-pulse" style={{ animationDuration: '12s' }} />
      {Array.from({ length: 30 }).map((_, i) => (
        <div
          key={i}
          className="absolute bg-emerald-400/20 rounded-full animate-float-slow blur-sm"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${5 + Math.random() * 15}px`,
            height: `${5 + Math.random() * 15}px`,
            animationDuration: `${10 + Math.random() * 20}s`,
            animationDelay: `${Math.random() * -20}s`
          }}
        />
      ))}
    </div>
  );
};

export const FocusBackgrounds = ({ type, defaultColor }: { type: string, defaultColor?: string }) => {
  switch (type) {
    case 'Rain': return <RainBackground />;
    case 'Night Sky': return <NightSkyBackground />;
    case 'Fireplace': return <FireplaceBackground />;
    case 'Forest': return <ForestBackground />;
    case 'Minimal':
    default:
      return (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-1000">
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,var(--tw-gradient-from)_0%,transparent_70%)] from-${defaultColor}-500/10 opacity-30`} />
          <div className="noise-bg absolute inset-0 opacity-10" />
        </div>
      );
  }
};
