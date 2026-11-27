/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, ShieldAlert, Zap, Radio, Target } from 'lucide-react';
import { AttackInfo, cn } from '../lib/utils';
import * as d3 from 'd3';
import { feature } from 'topojson-client';

interface AttackMapProps {
  attacks: AttackInfo[];
  language?: string;
}

// Precise Location Mapping (Lat/Long) for common simulation locations
const LOCATION_COORDS: Record<string, [number, number]> = {
  'Moscow, RU': [37.6173, 55.7558],
  'Beijing, CN': [116.4074, 39.9042],
  'Chicago, US': [-87.6298, 41.8781],
  'Mountain View, US': [-122.0841, 37.4220],
  'Berlin, DE': [13.4050, 52.5200],
  'Paris, FR': [2.3522, 48.8566],
  'London, UK': [-0.1278, 51.5074],
  'Tokyo, JP': [139.6503, 35.6762],
  'San Francisco, US': [-122.4194, 37.7749],
  'New York, US': [-74.0060, 40.7128],
  'Sydney, AU': [151.2093, -33.8688],
  'Sao Paulo, BR': [-46.6333, -23.5505],
  'Cape Town, ZA': [18.4241, -33.9249],
  'Dubai, AE': [55.2708, 25.2048],
  'Singapore, SG': [103.8198, 1.3521],
  'Mumbai, IN': [72.8777, 19.0760],
  'Seoul, KR': [126.9780, 37.5665],
  'Bordeaux, FR': [-0.5792, 44.8378],
  'Lyon, FR': [4.8357, 45.7640],
  'Washington, US': [-77.0369, 38.9072],
  'Marseille, FR': [5.3698, 43.2965],
  'Rome, IT': [12.4964, 41.9028],
  'Madrid, ES': [-3.7038, 40.4168],
};

const JUCO_HQ: [number, number] = [2.3522, 48.8566]; // Paris, FR

const getCoordsWithFallback = (loc: string): [number, number] => {
  if (LOCATION_COORDS[loc]) return LOCATION_COORDS[loc];
  
  // Deterministic fallback based on string hash
  const hash = loc.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const lon = -180 + (hash % 360);
  const lat = -60 + (hash % 120);
  return [lon, lat];
};

export const AttackMap: React.FC<AttackMapProps> = ({ attacks }) => {
  const [worldData, setWorldData] = useState<any>(null);
  const [dimensions, setDimensions] = useState({ width: 1000, height: 500 });
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load TopoJSON data for the world - Using a reliable mirror
    fetch('https://unpkg.com/world-atlas@2.0.2/countries-110m.json')
      .then(res => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then(data => {
        const countries = feature(data, data.objects.countries);
        setWorldData(countries);
      })
      .catch(err => {
        console.error("Failed to load world map data:", err);
      });
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
          setDimensions({
            width: entry.contentRect.width,
            height: entry.contentRect.height
          });
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Set up projection (Mercator is good for general world view)
  const projection = useMemo(() => {
    return d3.geoMercator()
      .scale(dimensions.width / 6.2)
      .translate([dimensions.width / 2, dimensions.height / 1.5]);
  }, [dimensions]);

  const pathGenerator = useMemo(() => {
    return d3.geoPath().projection(projection);
  }, [projection]);

  const activeAttacks = useMemo(() => 
    attacks.filter(a => a.status === 'active').slice(0, 15),
  [attacks]);

  const [targetX, targetY] = useMemo(() => projection(JUCO_HQ) || [0, 0], [projection]);
  const [hoveredAttack, setHoveredAttack] = useState<{ attack: AttackInfo; x: number; y: number } | null>(null);

  const handleMouseMove = (e: React.MouseEvent, attack: AttackInfo) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setHoveredAttack({
      attack,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[450px] bg-slate-950 rounded-3xl overflow-hidden border border-white/10 group shadow-2xl"
    >
      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{ 
          backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
          backgroundSize: '30px 30px'
        }} 
      />

      {/* Cyberpunk Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.9)_100%)] pointer-events-none" />

      {worldData ? (
        <svg 
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          className="w-full h-full"
        >
          {/* Countries */}
          <g className="countries">
            {worldData.features.map((f: any, i: number) => (
              <path
                key={i}
                d={pathGenerator(f) || ""}
                fill="#0f172a"
                stroke="#1e293b"
                strokeWidth="0.8"
                className="transition-colors duration-500 hover:fill-slate-800"
              />
            ))}
          </g>

          {/* Connection Lines (Arcs) */}
          <AnimatePresence>
            {activeAttacks.map((attack) => {
              const coords = getCoordsWithFallback(attack.location);
              const [sx, sy] = projection(coords) || [0, 0];
              
              // Skip if source is target (too close)
              if (Math.abs(sx - targetX) < 5 && Math.abs(sy - targetY) < 5) return null;

              const midX = (sx + targetX) / 2;
              const midY = Math.min(sy, targetY) - (Math.abs(sx - targetX) * 0.2 + 40); 

              return (
                <g key={attack.id}>
                  {/* The Path */}
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.4 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    d={`M ${sx} ${sy} Q ${midX} ${midY} ${targetX} ${targetY}`}
                    fill="none"
                    stroke={attack.severity === 'critical' ? '#ef4444' : '#f59e0b'}
                    strokeWidth="1.5"
                    strokeDasharray="5 3"
                    className="filter drop-shadow-[0_0_2px_currentColor] pointer-events-none"
                  />

                  {/* Hit Area for Tooltip */}
                  <path
                    d={`M ${sx} ${sy} Q ${midX} ${midY} ${targetX} ${targetY}`}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="12"
                    className="cursor-crosshair"
                    onMouseEnter={(e) => handleMouseMove(e, attack)}
                    onMouseMove={(e) => handleMouseMove(e, attack)}
                    onMouseLeave={() => setHoveredAttack(null)}
                  />

                  {/* Pulsing Dot at Source */}
                  <g transform={`translate(${sx}, ${sy})`}>
                    <circle r="3" fill={attack.severity === 'critical' ? '#ef4444' : '#f59e0b'} />
                    <motion.circle
                      r="12"
                      initial={{ scale: 0, opacity: 0.8 }}
                      animate={{ scale: 2.5, opacity: 0 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                      stroke={attack.severity === 'critical' ? '#EF4444' : '#F59E0B'}
                      strokeWidth="1.5"
                      fill="none"
                    />
                  </g>

                  {/* Incoming Pulse Effect */}
                  <motion.circle
                    r="2.5"
                    fill={attack.severity === 'critical' ? '#ef4444' : '#f59e0b'}
                    initial={{ offsetDistance: "0%" }}
                    animate={{ offsetDistance: "100%" }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    style={{ 
                      offsetPath: `path("M ${sx} ${sy} Q ${midX} ${midY} ${targetX} ${targetY}")`,
                      filter: 'drop-shadow(0 0 5px currentColor)'
                    }}
                  />
                </g>
              );
            })}
          </AnimatePresence>

          {/* Central Command Beacon */}
          <g transform={`translate(${targetX}, ${targetY})`}>
            <motion.circle
              r="24"
              animate={{ 
                scale: [1, 1.3, 1],
                opacity: [0.1, 0.25, 0.1] 
              }}
              transition={{ duration: 3, repeat: Infinity }}
              fill="#06b6d4"
            />
            <circle r="6" fill="#06b6d4" className="filter drop-shadow-[0_0_10px_#06b6d4]" />
            <motion.circle
              r="14"
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="1"
              strokeDasharray="4 6"
              opacity="0.5"
            />
          </g>
        </svg>
      ) : (
        <div className="flex flex-col items-center justify-center h-full gap-5 text-slate-500">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 rounded-full border-t-2 border-cyan-500 border-r-2 border-r-transparent"
          />
          <span className="text-[11px] font-black uppercase tracking-[0.3em] text-cyan-500 animate-pulse">Establishing Global Satellite Link...</span>
        </div>
      )}

      {/* Interface Overlays */}
      <div className="absolute top-8 left-8 flex flex-col gap-1.5">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping shadow-[0_0_10px_#06b6d4]" />
          <h3 className="text-[12px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
            JUCO Intelligence Sphere
          </h3>
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-[10px] text-slate-500 font-mono tracking-widest bg-black/30 backdrop-blur-sm px-2 py-1 rounded inline-block">
            SURVEILLANCE NODE PRO v5.0
          </p>
          {activeAttacks.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-red-500/10 border border-red-500/20 rounded px-2 py-1 flex items-center gap-2"
            >
              <Zap className="w-3 h-3 text-red-500" />
              <span className="text-[9px] text-red-500 font-black uppercase tracking-tighter">
                LAST ORIGIN: {activeAttacks[0].city}, {activeAttacks[0].country?.toUpperCase()}
              </span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Stats Counter */}
      <div className="absolute bottom-8 left-8 flex gap-4 pointer-events-none">
        <div className="bg-black/60 backdrop-blur-xl border border-white/5 rounded-xl px-4 py-2.5 flex flex-col gap-1 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500 group-hover:bg-cyan-400 transition-colors" />
          <span className="text-[8px] text-slate-500 font-black uppercase tracking-widest">Live Vectors</span>
          <div className="flex items-center gap-2">
            <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span className="text-[16px] font-black text-white font-mono leading-none">{activeAttacks.length}</span>
          </div>
        </div>
        <div className="bg-black/60 backdrop-blur-xl border border-white/5 rounded-xl px-4 py-2.5 flex flex-col gap-1 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-red-600" />
          <span className="text-[8px] text-slate-500 font-black uppercase tracking-widest">Active Threats</span>
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-red-500 animate-bounce" />
            <span className="text-[16px] font-black text-red-500 font-mono leading-none">
              {activeAttacks.filter(a => a.severity === 'critical').length}
            </span>
          </div>
        </div>
      </div>

      {/* System Origin Label */}
      <div className="absolute bottom-8 right-8 pointer-events-auto">
        <div className="bg-cyan-500/10 backdrop-blur-md border border-cyan-500/20 rounded-xl px-4 py-3 flex items-center gap-4 group hover:bg-cyan-500/20 transition-all cursor-default shadow-[0_0_30px_rgba(6,182,212,0.1)]">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center border border-cyan-400/30 group-hover:scale-110 transition-transform">
            <Target className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] text-cyan-500 font-black uppercase tracking-[0.2em] mb-0.5">Primary Origin</span>
            <span className="text-[11px] text-white font-black tracking-tight uppercase">Paris Datacenter AZ-01</span>
          </div>
        </div>
      </div>

      {/* Decorative Overlays */}
      <div className="absolute top-0 right-0 p-8 flex flex-col items-end opacity-20 pointer-events-none">
        <div className="font-mono text-[8px] text-cyan-500 text-right">
          LAT: 48.8566<br/>
          LON: 2.3522<br/>
          ALT: 45000ft
        </div>
      </div>
      
      {/* Scanline & CRT Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] shadow-inner" />

      {/* Tooltip */}
      <AnimatePresence>
        {hoveredAttack && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute z-50 pointer-events-none bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col gap-3 min-w-[240px]"
            style={{ 
              left: Math.min(hoveredAttack.x + 20, dimensions.width - 260), 
              top: Math.min(hoveredAttack.y + 20, dimensions.height - 180) 
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-2 h-2 rounded-full animate-pulse",
                  hoveredAttack.attack.severity === 'critical' ? "bg-red-500 shadow-[0_0_8px_#ef4444]" : "bg-amber-500 shadow-[0_0_8px_#f59e0b]"
                )} />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vector Detected</span>
              </div>
              <span className={cn(
                "px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-tighter border",
                hoveredAttack.attack.severity === 'critical' 
                  ? "bg-red-500/10 text-red-500 border-red-500/20" 
                  : "bg-amber-500/10 text-amber-500 border-amber-500/20"
              )}>
                {hoveredAttack.attack.severity}
              </span>
            </div>
            
            <div className="space-y-1">
              <h4 className="text-base font-black text-white italic tracking-tight leading-tight">
                {hoveredAttack.attack.type}
              </h4>
              <div className="flex items-center gap-2 text-slate-400">
                <ShieldAlert className="w-3 h-3 text-cyan-500" />
                <span className="text-[11px] font-mono tracking-tight">{hoveredAttack.attack.sourceIp}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/5 mt-1">
              <div className="flex flex-col">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Origin</span>
                <span className="text-[10px] text-white font-bold">{hoveredAttack.attack.location}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Target Port</span>
                <span className="text-[10px] text-cyan-500 font-mono font-bold">{hoveredAttack.attack.port}</span>
              </div>
            </div>

            {hoveredAttack.attack.city && (
              <div className="bg-white/5 rounded-lg px-3 py-2 flex items-center justify-between">
                <span className="text-[9px] font-black text-slate-400 uppercase">Localisation</span>
                <span className="text-[9px] text-white font-black">{hoveredAttack.attack.city}, {hoveredAttack.attack.country}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

