import { useEffect, useRef } from 'react';
import { BattleRoyaleEngine } from '../game/battleRoyaleEngine';
import { NAWASENA_LOCATIONS } from '../map/nawasenaConfig';
import { getNawasenaMapBitmap } from '../map/nawasenaMapBitmap';

interface RadarMapCanvasProps {
  engineRef: React.MutableRefObject<BattleRoyaleEngine>;
  size: number;
  showGridLabels?: boolean;
  className?: string;
  activePin?: { x: number; z: number } | null;
  onPlacePin?: (x: number, z: number) => void;
}

export function RadarMapCanvas({
  engineRef,
  size,
  showGridLabels = false,
  className = '',
  activePin = null,
  onPlacePin,
}: RadarMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const mapBitmap = getNawasenaMapBitmap();

    const render = () => {
      const eng = engineRef.current;
      const scale = size / eng.config.arenaSizeMeters;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Draw baked 4000x4000m Pulau Nawasena terrain, Crystal Lake, river, roads & bridges
      ctx.drawImage(mapBitmap, 0, 0, size, size);

      // Grid lines (A-H 500m chunks)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      const gridDivs = showGridLabels ? 8 : 4;
      for (let i = 1; i < gridDivs; i++) {
        const pos = (size / gridDivs) * i;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(size, pos);
        ctx.stroke();
      }

      if (showGridLabels) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        const cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        cols.forEach((c, idx) => {
          ctx.fillText(c, (size / 8) * idx + 4, 11);
        });
      }

      // 12 Pulau Nawasena Named Locations
      ctx.textBaseline = 'middle';
      for (const loc of NAWASENA_LOCATIONS) {
        const lx = loc.center.x * scale;
        const lz = loc.center.z * scale;
        ctx.fillStyle = loc.color;
        ctx.beginPath();
        ctx.arc(lx, lz, showGridLabels ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fill();

        if (showGridLabels) {
          ctx.textAlign = 'center';
          ctx.font = '700 9px "Outfit", sans-serif';
          ctx.fillStyle = 'rgba(11, 17, 23, 0.85)';
          ctx.fillText(loc.name, lx + 0.8, lz - 7.2);
          ctx.fillStyle = '#F8FAFC';
          ctx.fillText(loc.name, lx, lz - 8);
        }
      }

      // Next Target Safe Zone
      if (eng.safeZone.stage !== 'FINALIZED') {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.84)';
        ctx.lineWidth = showGridLabels ? 1.8 : 1.2;
        ctx.beginPath();
        ctx.arc(
          eng.safeZone.targetCenter.x * scale,
          eng.safeZone.targetCenter.y * scale,
          eng.safeZone.targetRadius * scale,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.restore();
      }

      // Current Safe Zone Circle
      ctx.strokeStyle = eng.safeZone.stage === 'SHRINKING' ? '#F59E0B' : '#38BDF8';
      ctx.lineWidth = showGridLabels ? 2.5 : 1.8;
      ctx.beginPath();
      ctx.arc(
        eng.safeZone.currentCenter.x * scale,
        eng.safeZone.currentCenter.y * scale,
        Math.max(1, eng.safeZone.currentRadius * scale),
        0,
        Math.PI * 2,
      );
      ctx.stroke();

      // Airplane Flight Path & Plane Marker
      if (eng.airplane.isActive || eng.matchPhase === 'PREPARATION') {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(eng.airplane.startPosition.x * scale, eng.airplane.startPosition.y * scale);
        ctx.lineTo(eng.airplane.endPosition.x * scale, eng.airplane.endPosition.y * scale);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(
          eng.airplane.currentPosition.x * scale,
          eng.airplane.currentPosition.y * scale,
          showGridLabels ? 5 : 3.5,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }

      // Active Landing Waypoint Pin
      if (activePin) {
        const px = activePin.x * scale;
        const pz = activePin.z * scale;
        ctx.strokeStyle = '#FB923C';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(px, pz, showGridLabels ? 8 : 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.arc(px, pz, showGridLabels ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Local Player Directional Marker
      const human = eng.getLocalHumanPlayer();
      if (human && human.state !== 'ELIMINATED') {
        const hx = human.position.x * scale;
        const hy = human.position.y * scale;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(human.headingRadians + Math.PI * 0.5);
        const r = showGridLabels ? 6 : 4.2;
        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(-r * 0.72, r * 0.85);
        ctx.lineTo(0, r * 0.45);
        ctx.lineTo(r * 0.72, r * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0B1117';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();

        if (!eng.isInsideSafeZone(human.position)) {
          ctx.save();
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.7)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(eng.safeZone.targetCenter.x * scale, eng.safeZone.targetCenter.y * scale);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
    };

    render();
    const timer = window.setInterval(render, 120);
    return () => window.clearInterval(timer);
  }, [activePin, engineRef, size, showGridLabels]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onPlacePin) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const nz = (e.clientY - rect.top) / rect.height;
    const arena = engineRef.current.config.arenaSizeMeters;
    onPlacePin(nx * arena, nz * arena);
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      style={{ width: size, height: size }}
      className={`block ${onPlacePin ? 'cursor-crosshair' : ''} ${className}`}
      aria-label={showGridLabels ? 'Full Tactical Arena Map' : 'Arena Minimap'}
    />
  );
}

