
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface FluidSphereProps {
  state: 'IDLE' | 'AGITATED' | 'EXPLODING' | 'CHARGING';
  isBerserk: boolean;
  volume: number; // 0-100
  dimmed?: boolean; // 文字出现时变暗
}

const FluidSphere: React.FC<FluidSphereProps> = ({ state, isBerserk, volume, dimmed = false }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 400; 
    const height = 400;
    const center = { x: width / 2, y: height / 2 };
    
    d3.select(svgRef.current).selectAll("*").remove();
    const svg = d3.select(svgRef.current)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .style("overflow", "visible");

    const defs = svg.append("defs");
    
    // --- 内燃式渐变设计 ---
    const rageGrad = defs.append("radialGradient").attr("id", "gradRage");
    rageGrad.append("stop").attr("offset", "10%").attr("stop-color", "#FF3366");
    rageGrad.append("stop").attr("offset", "70%").attr("stop-color", "#330011");
    rageGrad.append("stop").attr("offset", "100%").attr("stop-color", "#050510");

    const berserkGrad = defs.append("radialGradient").attr("id", "gradBerserk");
    berserkGrad.append("stop").attr("offset", "0%").attr("stop-color", "#00FFFF");
    berserkGrad.append("stop").attr("offset", "50%").attr("stop-color", "#003366");
    berserkGrad.append("stop").attr("offset", "100%").attr("stop-color", "#050510");

    const idleGrad = defs.append("radialGradient").attr("id", "gradIdle");
    idleGrad.append("stop").attr("offset", "0%").attr("stop-color", "#9D00FF");
    idleGrad.append("stop").attr("offset", "60%").attr("stop-color", "#1A0033");
    idleGrad.append("stop").attr("offset", "100%").attr("stop-color", "#050510");

    const getFill = () => {
        if (state === 'EXPLODING' || state === 'AGITATED') return "url(#gradRage)";
        if (isBerserk) return "url(#gradBerserk)";
        return "url(#gradIdle)";
    };

    const getGlowColor = () => {
        if (state === 'EXPLODING' || state === 'AGITATED') return "#FF0055";
        if (isBerserk) return "#00FFFF";
        return "#7000FF";
    };

    const numPoints = 40; 
    const angleStep = (Math.PI * 2) / numPoints;
    let time = 0;
    let lerpRadius = 100;

    const path = svg.append("path")
      .attr("fill", getFill())
      .attr("stroke", "none")
      .style("transition", "fill 0.8s cubic-bezier(0.23, 1, 0.32, 1)")
      .style("opacity", dimmed ? 0.2 : 1);

    const animate = () => {
      time += (state === 'AGITATED' || isBerserk) ? 0.05 : 0.015;
      
      let targetRadius = 100;
      if (state === 'EXPLODING') targetRadius = 135;
      else if (state === 'AGITATED') targetRadius = 115;
      else if (state === 'CHARGING') targetRadius = 65;
      
      lerpRadius += (targetRadius - lerpRadius) * 0.12;

      const points: [number, number][] = [];
      const volMod = Math.max(0, volume / 2.5);

      for (let i = 0; i < numPoints; i++) {
        const angle = i * angleStep;
        const wave1 = Math.sin(angle * 2 + time) * 10;
        const wave2 = Math.cos(angle * 3 - time * 0.8) * 6;
        const wave3 = Math.sin(angle * 5 + time * 1.5) * (isBerserk ? 12 : 2);
        let turbulence = wave1 + wave2 + wave3;
        if (state === 'IDLE') turbulence *= 0.3;
        
        const r = lerpRadius + turbulence + volMod;
        points.push([
          center.x + Math.cos(angle) * r,
          center.y + Math.sin(angle) * r
        ]);
      }

      const lineGenerator = d3.line().curve(d3.curveBasisClosed);
      path.attr("d", lineGenerator(points) || "");
      path.attr("fill", getFill());
      path.style("opacity", dimmed ? 0.15 : 1);
      path.style("filter", `blur(1px) drop-shadow(0 0 ${isBerserk ? 45 : 30}px ${getGlowColor()}77)`);
      
      simulationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => { if (simulationRef.current) cancelAnimationFrame(simulationRef.current); };
  }, [state, isBerserk, volume, dimmed]);

  return (
    <div className="relative w-full aspect-square flex items-center justify-center pointer-events-none select-none">
      <svg ref={svgRef} className="w-[85%] h-[85%]" />
      <div className={`absolute w-1/3 h-1/3 rounded-full blur-[60px] pointer-events-none transition-all duration-1000 ${
        isBerserk ? 'bg-cyan-400/30' : (state === 'AGITATED' || state === 'EXPLODING') ? 'bg-red-500/40' : 'bg-purple-600/20'
      }`} style={{ opacity: dimmed ? 0.05 : 1 }} />
    </div>
  );
};

export default FluidSphere;
