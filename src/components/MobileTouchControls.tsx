import { useRef, useState } from 'react';
import {
  ArrowDown,
  Backpack,
  Car,
  Crosshair,
  DoorOpen,
  Flame,
  Package,
  RefreshCw,
  Shield,
  User,
} from 'lucide-react';
import { PlayerStance, VehicleEntity } from '../game3d/types3d';

interface MobileTouchControlsProps {
  stance: PlayerStance;
  isAiming: boolean;
  canShoot: boolean;
  nearbyDoorLabel: string | null;
  nearbyLootLabel: string | null;
  nearbyVehicle: VehicleEntity | null;
  currentVehicle: VehicleEntity | null;
  onJoystickMove: (dx: number, dy: number) => void;
  onLookDrag: (dx: number, dy: number) => void;
  onFireStart: () => void;
  onFireEnd: () => void;
  onToggleAim: () => void;
  onJump: () => void;
  onCrouch: () => void;
  onProne: () => void;
  onReload: () => void;
  onOpenInventory: () => void;
  onInteract: () => void;
  onVehicleToggle: () => void;
}

export function MobileTouchControls({
  stance,
  isAiming,
  canShoot,
  nearbyDoorLabel,
  nearbyLootLabel,
  nearbyVehicle,
  currentVehicle,
  onJoystickMove,
  onLookDrag,
  onFireStart,
  onFireEnd,
  onToggleAim,
  onJump,
  onCrouch,
  onProne,
  onReload,
  onOpenInventory,
  onInteract,
  onVehicleToggle,
}: MobileTouchControlsProps) {
  const joyRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const lookPointerIdRef = useRef<number | null>(null);
  const lastLookPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const updateJoystick = (clientX: number, clientY: number) => {
    const el = joyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobPos({ x: dx, y: dy });
    onJoystickMove(dx / maxR, dy / maxR);
  };

  const resetJoystick = () => {
    joyPointerIdRef.current = null;
    setKnobPos({ x: 0, y: 0 });
    onJoystickMove(0, 0);
  };

  return (
    <>
      {/* Right-side invisible touch camera look pad */}
      <div
        className="fixed right-0 top-24 bottom-24 w-1/2 z-10 pointer-events-auto touch-none"
        aria-label="Touch Camera Look Area"
        onPointerDown={(e) => {
          if (lookPointerIdRef.current === null) {
            lookPointerIdRef.current = e.pointerId;
            lastLookPosRef.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (lookPointerIdRef.current === e.pointerId) {
            const dx = e.clientX - lastLookPosRef.current.x;
            const dy = e.clientY - lastLookPosRef.current.y;
            lastLookPosRef.current = { x: e.clientX, y: e.clientY };
            onLookDrag(dx, dy);
          }
        }}
        onPointerUp={(e) => {
          if (lookPointerIdRef.current === e.pointerId) {
            lookPointerIdRef.current = null;
          }
        }}
        onPointerCancel={(e) => {
          if (lookPointerIdRef.current === e.pointerId) {
            lookPointerIdRef.current = null;
          }
        }}
      />

      {/* Bottom-Left Virtual Analog Joystick */}
      <div className="fixed left-4 bottom-4 sm:left-6 sm:bottom-6 z-20 pointer-events-auto flex items-end gap-3">
        <div
          ref={joyRef}
          aria-label="Movement Joystick"
          onPointerDown={(e) => {
            joyPointerIdRef.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateJoystick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (joyPointerIdRef.current === e.pointerId) {
              updateJoystick(e.clientX, e.clientY);
            }
          }}
          onPointerUp={resetJoystick}
          onPointerCancel={resetJoystick}
          className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#0B1117]/75 border-2 border-slate-600/70 touch-none select-none flex items-center justify-center shadow-xl"
        >
          <div className="w-12 h-12 rounded-full border border-slate-700/80 pointer-events-none" />
          <div
            className="absolute w-11 h-11 rounded-full bg-sky-400/90 border-2 border-slate-950 shadow-md pointer-events-none"
            style={{
              transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
            }}
          />
        </div>

        {/* Inventory & Interact Buttons next to Joystick */}
        <div className="flex flex-col gap-2">
          {(nearbyDoorLabel || nearbyLootLabel) && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onInteract();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-xs shadow-lg cursor-pointer whitespace-nowrap"
            >
              {nearbyLootLabel ? <Package className="w-3.5 h-3.5" /> : <DoorOpen className="w-3.5 h-3.5" />}
              <span>{nearbyLootLabel ?? nearbyDoorLabel}</span>
            </button>
          )}

          {(nearbyVehicle || currentVehicle) && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onVehicleToggle();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs shadow-lg cursor-pointer whitespace-nowrap"
            >
              <Car className="w-3.5 h-3.5" />
              <span>{currentVehicle ? 'Exit Vehicle [G]' : `Drive ${nearbyVehicle?.label ?? 'Vehicle'} [G]`}</span>
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            aria-label="Open Inventory"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenInventory();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1117]/90 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Backpack className="w-3.5 h-3.5 text-amber-400" />
            <span>Bag [I]</span>
          </button>
        </div>
      </div>

      {/* Bottom-Right Mobile TPS Action Cluster */}
      {canShoot && (
        <div className="fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-20 pointer-events-auto flex flex-col items-end gap-2">
          {/* Stance + Reload Row */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Reload Weapon"
              onClick={(e) => {
                e.currentTarget.blur();
                onReload();
              }}
              className="w-11 h-11 rounded-full bg-[#0B1117]/88 border border-slate-700 hover:bg-slate-800 text-slate-200 flex items-center justify-center cursor-pointer"
              title="Reload [R]"
            >
              <RefreshCw className="w-4 h-4 text-sky-400" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Crouch"
              onClick={(e) => {
                e.currentTarget.blur();
                onCrouch();
              }}
              className={`w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer ${
                stance === 'CROUCH'
                  ? 'bg-amber-500 border-amber-400 text-slate-950'
                  : 'bg-[#0B1117]/88 border-slate-700 text-slate-200 hover:bg-slate-800'
              }`}
              title="Crouch [C]"
            >
              <User className="w-4 h-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Prone"
              onClick={(e) => {
                e.currentTarget.blur();
                onProne();
              }}
              className={`w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer ${
                stance === 'PRONE'
                  ? 'bg-amber-500 border-amber-400 text-slate-950'
                  : 'bg-[#0B1117]/88 border-slate-700 text-slate-200 hover:bg-slate-800'
              }`}
              title="Prone [Z]"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Jump"
              onClick={(e) => {
                e.currentTarget.blur();
                onJump();
              }}
              className="w-11 h-11 rounded-full bg-[#0B1117]/88 border border-slate-700 hover:bg-slate-800 text-slate-200 flex items-center justify-center text-xs font-bold cursor-pointer"
              title="Jump [Space]"
            >
              JMP
            </button>
          </div>

          {/* Primary Combat Row: ADS Aim + Fire */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Aim Down Sights"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleAim();
              }}
              className={`w-14 h-14 rounded-full border-2 flex items-center justify-center cursor-pointer shadow-lg ${
                isAiming
                  ? 'bg-sky-500 border-sky-300 text-slate-950'
                  : 'bg-[#0B1117]/90 border-slate-600 text-slate-100 hover:bg-slate-800'
              }`}
              title="Aim / ADS [Right Click]"
            >
              <Crosshair className="w-6 h-6" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Fire Weapon"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                onFireStart();
              }}
              onPointerUp={onFireEnd}
              onPointerCancel={onFireEnd}
              className="w-16 h-16 rounded-full bg-amber-500 active:bg-amber-400 border-2 border-amber-300 text-slate-950 flex items-center justify-center cursor-pointer shadow-xl touch-none"
              title="Fire [Left Click]"
            >
              <Flame className="w-7 h-7 fill-current" />
            </button>
          </div>
        </div>
      )}

      {/* Keep unused Shield import cleanly optional or omit */}
      <span className="hidden">
        <Shield />
      </span>
    </>
  );
}
