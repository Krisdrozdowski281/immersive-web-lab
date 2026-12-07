import React, { useEffect, useRef, useState } from 'react';
import { Network, RotateCw, Zap } from 'lucide-react';
import { rainforestAudio } from '../../audio/RainforestAudioEngine';

type SignalMode = 'mycelium' | 'carbon' | 'defense';

interface RootNode {
  id: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  label?: string;
  sublabel?: string;
  isMother?: boolean;
}

interface HyphaEdge {
  a: number;
  b: number;
}

interface SignalPacket {
  edgeIdx: number;
  progress: number; // 0..1
  speed: number;
  reverse: boolean;
}

// Build deterministic 3D subterranean mycorrhizal root network
function buildMyceliumGraph(): { nodes: RootNode[]; edges: HyphaEdge[] } {
  const nodes: RootNode[] = [
    { id: 0, x: -0.05, y: 0.22, z: 0.0, radius: 7.5, label: 'MOTHER CEIBA', sublabel: '68m · Carbon Donor', isMother: true },
    { id: 1, x: -0.92, y: 0.14, z: -0.35, radius: 6.0, label: 'BRAZIL NUT TITAN', sublabel: '52m · Phosphorus Hub', isMother: true },
    { id: 2, x: 0.88, y: 0.12, z: 0.34, radius: 5.5, label: 'STRANGLER FIG', sublabel: '41m · Kin Receiver', isMother: true },
    { id: 3, x: 0.16, y: 0.04, z: -0.82, radius: 4.5, label: 'SHADE SAPLING', sublabel: '1.8m · +42% Subsidized C' },
    { id: 4, x: -0.68, y: 0.02, z: 0.72, radius: 4.2, label: 'MYCENA CLUSTER', sublabel: 'Fungal Relay Node' },
  ];

  // Add 34 subterranean mycorrhizal junction nodes distributed across soil layers
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 5; i < 40; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 0.25 + rand() * 1.15;
    nodes.push({
      id: i,
      x: Math.cos(angle) * dist,
      y: -0.08 - rand() * 0.48,
      z: Math.sin(angle) * dist * 0.9,
      radius: 1.8 + rand() * 2.2,
    });
  }

  // Connect nearby nodes into a rich organic mycorrhizal web
  const edges: HyphaEdge[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const dists: { idx: number; d: number }[] = [];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const dx = nodes[i].x - nodes[j].x;
      const dy = (nodes[i].y - nodes[j].y) * 1.5;
      const dz = nodes[i].z - nodes[j].z;
      dists.push({ idx: j, d: Math.hypot(dx, dy, dz) });
    }
    dists.sort((a, b) => a.d - b.d);
    const maxLinks = i < 5 ? 6 : 3;
    for (let k = 0; k < maxLinks; k++) {
      const target = dists[k].idx;
      const exists = edges.some(
        (e) => (e.a === i && e.b === target) || (e.a === target && e.b === i)
      );
      if (!exists && dists[k].d < 0.92) {
        edges.push({ a: i, b: target });
      }
    }
  }

  return { nodes, edges };
}

export const MyceliumNetwork3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<SignalMode>('mycelium');
  const [autoRotate, setAutoRotate] = useState(true);

  const stateRef = useRef({
    yaw: 0.42,
    pitch: 0.44,
    targetYaw: 0.42,
    targetPitch: 0.44,
    dragging: false,
    lastX: 0,
    lastY: 0,
    mode: 'mycelium' as SignalMode,
    autoRotate: true,
    packets: [] as SignalPacket[],
    edgeCount: 0,
  });

  useEffect(() => {
    stateRef.current.mode = mode;
  }, [mode]);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  const dispatchBurst = () => {
    const s = stateRef.current;
    for (let i = 0; i < 24; i++) {
      s.packets.push({
        edgeIdx: Math.floor(Math.random() * Math.max(1, s.edgeCount)),
        progress: 0,
        speed: 0.012 + Math.random() * 0.016,
        reverse: Math.random() > 0.5,
      });
    }
    if (s.packets.length > 90) {
      s.packets.splice(0, s.packets.length - 90);
    }
    rainforestAudio.triggerCanopyCall();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { nodes, edges } = buildMyceliumGraph();
    stateRef.current.edgeCount = edges.length;

    // Seed continuous ambient fungal nutrient packets
    stateRef.current.packets = Array.from({ length: 28 }, () => ({
      edgeIdx: Math.floor(Math.random() * edges.length),
      progress: Math.random(),
      speed: 0.007 + Math.random() * 0.01,
      reverse: Math.random() > 0.5,
    }));

    let width = 800;
    let height = 450;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(280, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const project = (x: number, y: number, z: number, yaw: number, pitch: number) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;

      const fov = Math.min(width, height) * 0.92;
      const camDist = 2.85;
      const scale = fov / (camDist + z2);

      return {
        sx: width * 0.5 + x1 * scale,
        sy: height * 0.53 - y2 * scale,
        depth: z2,
        scale,
      };
    };

    const getPalette = (m: SignalMode) => {
      if (m === 'carbon') {
        return {
          edge: 'rgba(251, 191, 36, 0.24)',
          node: '#fbbf24',
          pulse: '#fef08a',
          glow: 'rgba(251, 191, 36, 0.55)',
        };
      }
      if (m === 'defense') {
        return {
          edge: 'rgba(251, 113, 133, 0.24)',
          node: '#fb7185',
          pulse: '#fda4af',
          glow: 'rgba(244, 63, 94, 0.55)',
        };
      }
      return {
        edge: 'rgba(45, 212, 191, 0.24)',
        node: '#2dd4bf',
        pulse: '#a7f3d0',
        glow: 'rgba(45, 212, 191, 0.55)',
      };
    };

    let rafId = 0;

    const render = () => {
      const s = stateRef.current;
      if (s.autoRotate && !s.dragging) {
        s.targetYaw += 0.0024;
      }
      s.yaw += (s.targetYaw - s.yaw) * 0.08;
      s.pitch += (s.targetPitch - s.pitch) * 0.08;

      ctx.clearRect(0, 0, width, height);
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        20,
        width * 0.5,
        height * 0.5,
        width * 0.65
      );
      bg.addColorStop(0, 'rgba(9, 34, 24, 0.44)');
      bg.addColorStop(1, 'rgba(2, 7, 5, 0.88)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const pal = getPalette(s.mode);
      const projNodes = nodes.map((n) => ({
        ...n,
        ...project(n.x, n.y, n.z, s.yaw, s.pitch),
      }));

      // Draw subtle humus soil-surface horizon ellipse
      ctx.save();
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.11)';
      ctx.setLineDash([4, 7]);
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const ang = (i / 48) * Math.PI * 2;
        const pt = project(Math.cos(ang) * 1.35, 0.14, Math.sin(ang) * 1.15, s.yaw, s.pitch);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Draw fungal hyphae edges
      ctx.lineWidth = 1;
      for (let i = 0; i < edges.length; i++) {
        const a = projNodes[edges[i].a];
        const b = projNodes[edges[i].b];
        ctx.strokeStyle = pal.edge;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // Update & draw flowing biochemical nutrient / defense signal packets
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = s.packets.length - 1; i >= 0; i--) {
        const pkt = s.packets[i];
        pkt.progress += pkt.speed;
        if (pkt.progress >= 1) {
          // Hop to a random connected edge for continuous organic flow
          if (s.packets.length <= 30) {
            pkt.edgeIdx = Math.floor(Math.random() * edges.length);
            pkt.progress = 0;
            pkt.reverse = Math.random() > 0.5;
          } else {
            s.packets.splice(i, 1);
            continue;
          }
        }
        const edge = edges[pkt.edgeIdx];
        if (!edge) continue;
        const from = projNodes[pkt.reverse ? edge.b : edge.a];
        const to = projNodes[pkt.reverse ? edge.a : edge.b];
        const px = from.sx + (to.sx - from.sx) * pkt.progress;
        const py = from.sy + (to.sy - from.sy) * pkt.progress;

        const halo = ctx.createRadialGradient(px, py, 0, px, py, 10);
        halo.addColorStop(0, pal.glow);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.pulse;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Draw root junction nodes + towering trunks rising from mother tree bases
      const sortedNodes = [...projNodes].sort((a, b) => b.depth - a.depth);
      for (const n of sortedNodes) {
        if (n.label) {
          const trunkTop = project(n.x, n.y + (n.isMother ? 0.56 : 0.3), n.z, s.yaw, s.pitch);
          ctx.strokeStyle = n.isMother ? pal.node : 'rgba(167, 243, 208, 0.55)';
          ctx.lineWidth = n.isMother ? 2.2 : 1.1;
          ctx.beginPath();
          ctx.moveTo(n.sx, n.sy);
          ctx.lineTo(trunkTop.sx, trunkTop.sy);
          ctx.stroke();

          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.fillStyle = n.isMother ? pal.pulse : 'rgba(226, 245, 236, 0.85)';
          ctx.fillText(n.label, trunkTop.sx + 8, trunkTop.sy + 3);
          if (n.sublabel) {
            ctx.font = '400 9px "JetBrains Mono", monospace';
            ctx.fillStyle = 'rgba(148, 198, 175, 0.78)';
            ctx.fillText(n.sublabel, trunkTop.sx + 8, trunkTop.sy + 14);
          }
        }

        const r = Math.max(1.5, n.radius * (n.scale / 210));
        ctx.fillStyle = n.label ? pal.pulse : pal.node;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    stateRef.current.dragging = true;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!stateRef.current.dragging) return;
    const dx = e.clientX - stateRef.current.lastX;
    const dy = e.clientY - stateRef.current.lastY;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    stateRef.current.targetYaw += dx * 0.0075;
    stateRef.current.targetPitch = Math.max(
      0.16,
      Math.min(1.18, stateRef.current.targetPitch + dy * 0.0065)
    );
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stateRef.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div className="lab-panel sonar-3d-panel" onClick={(e) => e.stopPropagation()}>
      <div className="lab-header sonar-header">
        <div>
          <span className="lab-kicker is-forest-kicker">
            <Network size={12} />
            SUBTERRANEAN RHIZOSPHERE · 0m → -2m DEPTH
          </span>
          <h3 className="lab-title">The 3D Mycelial “Wood Wide Web”</h3>
          <p className="lab-subtitle">
            Drag to orbit the symbiotic mycorrhizal network beneath the forest floor. Ancient Mother
            Trees shuttle carbon sugars, phosphorus, and chemical pest warnings to shaded saplings
            through miles of glowing fungal hyphae.
          </p>
        </div>

        <div className="sonar-toolbar">
          <div className="segmented-control">
            {(
              [
                ['mycelium', 'Hyphae'],
                ['carbon', 'Carbon Flux'],
                ['defense', 'Defense Alert'],
              ] as [SignalMode, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`seg-btn ${mode === key ? 'is-active is-forest-seg' : ''}`}
                onClick={() => setMode(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`hud-btn ${autoRotate ? 'is-forest-active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            <RotateCw size={13} />
            <span>Orbit</span>
          </button>

          <button
            type="button"
            className="hud-btn is-forest-active"
            onClick={dispatchBurst}
          >
            <Zap size={13} />
            <span>Send Signal</span>
          </button>
        </div>
      </div>

      <div className="sonar-canvas-shell is-forest-shell">
        <canvas
          ref={canvasRef}
          className="sonar-3d-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <div className="sonar-overlay-badge">
          DRAG TO ORBIT · LIVE MYCORRHIZAL BIOCHEMICAL TRANSFER
        </div>
      </div>
    </div>
  );
};
