
import React, { useEffect, useRef } from 'react';
import Matter from 'matter-js';
import { Tag } from '../types';

interface PhysicsTagsProps {
  tags: Tag[];
  onTagSelect: (label: string) => void;
}

const PhysicsTags: React.FC<PhysicsTagsProps> = ({ tags, onTagSelect }) => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef(Matter.Engine.create());

  useEffect(() => {
    if (!sceneRef.current) return;

    const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Events } = Matter;
    const engine = engineRef.current;
    const width = sceneRef.current.clientWidth;
    const height = sceneRef.current.clientHeight;

    const render = Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        width,
        height,
        wireframes: false,
        background: 'transparent',
      }
    });

    // Boundaries: Invisible walls to keep tags in the "pit"
    const ground = Bodies.rectangle(width / 2, height + 10, width, 20, { isStatic: true });
    const leftWall = Bodies.rectangle(-10, height / 2, 20, height, { isStatic: true });
    const rightWall = Bodies.rectangle(width + 10, height / 2, 20, height, { isStatic: true });
    
    // Create Tag Bodies: Solid Bricks
    const tagBodies = tags.map((tag, i) => {
      const x = (width / tags.length) * i + 40;
      const y = -50 - (i * 30);
      const label = tag.label.cn;
      
      const w = label.length * 14 + 32;
      const h = 40;
      
      const body = Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: 0 }, // Sharp corners for "brick" look
        render: {
          fillStyle: '#FFFFFF',
        },
        restitution: 0.2,
        friction: 0.5,
      });
      
      (body as any).tagLabel = label;
      return body;
    });

    Composite.add(engine.world, [ground, leftWall, rightWall, ...tagBodies]);

    // Mouse Interaction
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: { visible: false }
      }
    });
    Composite.add(engine.world, mouseConstraint);

    // Select tag on click
    Events.on(mouseConstraint, 'mousedown', () => {
      const body = mouseConstraint.body;
      if (body && (body as any).tagLabel) {
        onTagSelect((body as any).tagLabel);
      }
    });

    // Render Text Labels
    Events.on(render, 'afterRender', () => {
      const context = render.context;
      context.font = '900 12px Inter, sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#000000';

      tagBodies.forEach(body => {
        const { x, y } = body.position;
        const angle = body.angle;
        context.save();
        context.translate(x, y);
        context.rotate(angle);
        context.fillText((body as any).tagLabel, 0, 0);
        context.restore();
      });
    });

    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);

    return () => {
      Render.stop(render);
      Runner.stop(runner);
      Engine.clear(engine);
      render.canvas.remove();
    };
  }, [tags]);

  return <div ref={sceneRef} className="w-full h-full relative pointer-events-auto" />;
};

export default PhysicsTags;
