
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface GlitchCoreProps {
  state: 'IDLE' | 'AGITATED' | 'EXPLODING' | 'CHARGING';
  isBerserk: boolean;
  volume: number; // 0-100
  dimmed?: boolean;
}

const GlitchCore: React.FC<GlitchCoreProps> = ({ state, isBerserk, volume, dimmed = false }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [glitchIntensity, setGlitchIntensity] = useState(0);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 400;
    const height = 400;
    const center = { x: width / 2, y: height / 2 };
    
    const svg = d3.select(svgRef.current)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .style("overflow", "visible");

    svg.selectAll("*").remove();

    // Define Filters
    const defs = svg.append("defs");

    // Noise Texture Filter
    const filter = defs.append("filter").attr("id", "glitchFilter");
    filter.append("feTurbulence")
      .attr("type", "fractalNoise")
      .attr("baseFrequency", "0.01 0.1")
      .attr("numOctaves", "2")
      .attr("result", "noise")
      .append("animate")
      .attr("attributeName", "seed")
      .attr("values", "0;100")
      .attr("dur", "0.5s")
      .attr("repeatCount", "indefinite");

    filter.append("feDisplacementMap")
      .attr("in", "SourceGraphic")
      .attr("in2", "noise")
      .attr("scale", isBerserk || state === 'EXPLODING' ? "50" : "15")
      .attr("xChannelSelector", "R")
      .attr("yChannelSelector", "G");

    // Chromatic Aberration Layers
    const drawCore = (color: string, offset: number, opacity: number, id: string) => {
      return svg.append("path")
        .attr("id", id)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", "2")
        .attr("opacity", opacity)
        .style("filter", "url(#glitchFilter)")
        .style("transform", `translate(${offset}px, 0)`);
    };

    const redLayer = drawCore("#FF0055", -2, 0.8, "redLayer");
    const cyanLayer = drawCore("#00FFFF", 2, 0.8, "cyanLayer");
    const mainLayer = drawCore("#FFFFFF", 0, 1, "mainLayer");
    
    // Pixel blocks container
    const blockGroup = svg.append("g");

    const numPoints = 64; // High resolution for jaggedness
    const angleStep = (Math.PI * 2) / numPoints;
    let time = 0;

    const lineGenerator = d3.line().curve(d3.curveStep); // CURVE STEP for digital look

    const animate = () => {
      time += 0.1;
      const baseRadius = state === 'EXPLODING' ? 140 : state === 'CHARGING' ? 60 : 100;
      const jitter = (state === 'AGITATED' || isBerserk ? 20 : 5) + (volume / 5);

      const generatePoints = () => {
        const points: [number, number][] = [];
        for (let i = 0; i <= numPoints; i++) {
          const angle = i * angleStep;
          const r = baseRadius + (Math.random() - 0.5) * jitter + Math.sin(time + i * 0.5) * (jitter / 2);
          points.push([
            center.x + Math.cos(angle) * r,
            center.y + Math.sin(angle) * r
          ]);
        }
        return points;
      };

      const pData = lineGenerator(generatePoints()) || "";
      redLayer.attr("d", pData);
      cyanLayer.attr("d", pData);
      mainLayer.attr("d", pData).attr("stroke", isBerserk ? "#00FFFF" : (state === 'EXPLODING' ? "#FF0055" : "#FFFFFF"));

      // Random Pixel Blocks
      if (Math.random() > 0.8) {
        blockGroup.selectAll("rect").remove();
        for(let i=0; i<5; i++) {
            blockGroup.append("rect")
                .attr("x", center.x + (Math.random()-0.5) * 250)
                .attr("y", center.y + (Math.random()-0.5) * 250)
                .attr("width", Math.random() * 40 + 10)
                .attr("height", Math.random() * 5 + 2)
                .attr("fill", Math.random() > 0.5 ? "#FF0055" : "#00FFFF")
                .attr("opacity", Math.random());
        }
      }

      requestAnimationFrame(animate);
    };

    const animFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrame);
  }, [state, isBerserk, volume]);

  return (
    <div className={`relative w-full aspect-square flex items-center justify-center pointer-events-none select-none transition-opacity duration-500 ${dimmed ? 'opacity-20' : 'opacity-100'}`}>
      {/* Scanline Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none opacity-20" 
           style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 3px)' }} />
      
      <svg ref={svgRef} className="w-[90%] h-[90%] glitch-svg" />
      
      {/* Aggressive Glow */}
      <div className={`absolute w-1/2 h-1/2 rounded-full blur-[80px] transition-all duration-300 ${
        isBerserk ? 'bg-cyan-500/40' : (state === 'EXPLODING' || state === 'AGITATED') ? 'bg-red-600/50' : 'bg-purple-600/30'
      }`} />
      
      <style>{`
        @keyframes jitter {
          0% { transform: translate(0,0); }
          10% { transform: translate(-2px, 1px); }
          20% { transform: translate(2px, -2px); }
          30% { transform: translate(-1px, 2px); }
          40% { transform: translate(1px, -1px); }
          50% { transform: translate(-2px, -2px); }
          100% { transform: translate(0,0); }
        }
        .glitch-svg {
          animation: jitter 0.1s infinite;
          animation-play-state: ${state !== 'IDLE' || isBerserk ? 'running' : 'paused'};
        }
      `}</style>
    </div>
  );
};

export default GlitchCore;
