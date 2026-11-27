/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { 
  Network, 
  Activity, 
  Globe, 
  Server,
  ShieldCheck,
  Cpu,
  Zap
} from 'lucide-react';
import { motion } from 'motion/react';
import { ServerMetrics, cn } from '../lib/utils';
import { translations, Language } from '../lib/translations';
import * as d3 from 'd3';

interface NetworkVizProps {
  servers: ServerMetrics[];
  language: Language;
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  type: 'hub' | 'server';
  cpu?: number;
  rps?: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
}

export const NetworkViz: React.FC<NetworkVizProps> = ({ servers, language }) => {
  const t = translations[language];
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const nodes: Node[] = useMemo(() => [
    { id: 'hub', name: 'JUCO Core Hub', type: 'hub' },
    ...servers.map(s => ({ 
      id: s.id, 
      name: s.name, 
      type: 'server' as const, 
      cpu: s.cpu,
      rps: s.requestsPerSecond 
    }))
  ], [servers]);

  const links: Link[] = useMemo(() => 
    servers.map(s => ({ source: 'hub', target: s.id })),
  [servers]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-800))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(60));

    const g = svg.append("g");

    // Add connections
    const link = g.append("g")
      .attr("stroke", "rgba(34, 211, 238, 0.1)")
      .attr("stroke-width", 1.5)
      .selectAll("line")
      .data(links)
      .join("line");

    // Add connection markers (data packets)
    const packets = g.append("g")
      .selectAll("circle")
      .data(links)
      .join("circle")
      .attr("r", 2)
      .attr("fill", "#22d3ee")
      .attr("filter", "drop-shadow(0 0 4px #22d3ee)");

    function animatePackets() {
      packets.transition()
        .duration(2000)
        .ease(d3.easeLinear)
        .attrTween("transform", (d: any) => {
          return (t: number) => {
            const x = d.source.x + (d.target.x - d.source.x) * t;
            const y = d.source.y + (d.target.y - d.source.y) * t;
            return `translate(${x},${y})`;
          };
        })
        .on("end", animatePackets);
    }
    animatePackets();

    // Node groups
    const node = g.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<any, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));

    // Node content
    node.each(function(d: Node) {
      const el = d3.select(this);
      
      if (d.type === 'hub') {
        el.append("circle")
          .attr("r", 40)
          .attr("fill", "#0f172a")
          .attr("stroke", "#2563eb")
          .attr("stroke-width", 2)
          .attr("class", "filter drop-shadow-[0_0_20px_rgba(37,99,235,0.4)]");
        
        el.append("text")
          .text("CORE")
          .attr("dy", 5)
          .attr("text-anchor", "middle")
          .attr("fill", "white")
          .attr("font-size", "10px")
          .attr("font-weight", "900")
          .attr("class", "tracking-widest");
      } else {
        const isCritical = (d.cpu || 0) > 80;
        
        el.append("rect")
          .attr("x", -25)
          .attr("y", -25)
          .attr("width", 50)
          .attr("height", 50)
          .attr("rx", 12)
          .attr("fill", "#0f172a")
          .attr("stroke", isCritical ? "#ef4444" : "rgba(255,255,255,0.1)")
          .attr("stroke-width", 1.5)
          .attr("class", isCritical ? "animate-pulse" : "hover:stroke-cyan-500 transition-colors");

        el.append("text")
          .text(d.name.split(' ')[0])
          .attr("dy", 40)
          .attr("text-anchor", "middle")
          .attr("fill", "rgba(255,255,255,0.4)")
          .attr("font-size", "8px")
          .attr("font-weight", "bold")
          .attr("class", "uppercase tracking-tighter");
      }
    });

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    // Zoom/Pan
    svg.call(d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      }));

    return () => {
      simulation.stop();
    };
  }, [nodes, links]);

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex justify-between items-center bg-slate-900 border border-white/5 p-6 rounded-3xl">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight italic flex items-center gap-3">
            <Network className="w-6 h-6 text-cyan-500" />
            Graph Topology OS
          </h2>
          <p className="text-slate-500 text-xs mt-1">Génération temps réel de la structure logique de défense.</p>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/5 rounded-2xl">
             <Cpu className="w-4 h-4 text-cyan-500" />
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{servers.length} Connected Nodes</span>
           </div>
           <div className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 border border-blue-500/20 rounded-2xl">
             <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
             <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Core Synchronized</span>
           </div>
        </div>
      </div>

      <div 
        ref={containerRef}
        className="flex-1 bg-[#080a0f] border border-white/5 rounded-[2.5rem] relative overflow-hidden ring-1 ring-white/5 shadow-inner"
      >
        <svg 
          ref={svgRef} 
          className="w-full h-full cursor-grab active:cursor-grabbing"
          viewBox="0 0 1000 600"
        >
          {/* Grid Background in SVG */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Legend */}
        <div className="absolute top-6 left-6 p-4 bg-slate-950/80 backdrop-blur-xl border border-white/5 rounded-2xl space-y-3">
           <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-500 tracking-widest">
              <div className="w-3 h-3 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.5)]" />
              Central Control (Hub)
           </div>
           <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-500 tracking-widest">
              <div className="w-3 h-3 rounded bg-slate-800 border border-white/20" />
              Production Node
           </div>
           <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-500 tracking-widest">
              <div className="w-3 h-3 rounded bg-red-600 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
              Anomalous Node
           </div>
        </div>

        {/* Controls Overlay */}
        <div className="absolute bottom-6 right-6 flex gap-3">
           <button className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-white transition-all">
              <Zap className="w-4 h-4" />
           </button>
           <button className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-white transition-all">
              <Globe className="w-4 h-4" />
           </button>
        </div>
      </div>
    </div>
  );
};

