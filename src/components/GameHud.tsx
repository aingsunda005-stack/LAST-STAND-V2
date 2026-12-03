import {
  FolderGit2,
  HeartPulse,
  Map as MapIcon,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sliders,
  Syringe,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BattleRoyaleEngine,
  MatchPhase,
  MatchResult,
  PlayerAgent,
  SafeZoneStage,
  vecDistance,
} from '../game/battleRoyaleEngine';
import { TpsHudState } from '../game3d/types3d';
import { MobileTouchControls } from './MobileTouchControls';
import { RadarMapCanvas } from './RadarMapCanvas';

export interface HudSnapshot {
  matchPhase: MatchPhase;
  prepRemaining: number;
  elapsedSeconds: number;
  aliveCount: number;
  totalPlayers: number;
  localHuman: PlayerAgent | null;
  spectatedPlayer: PlayerAgent | null;
  canJump: boolean;
  canDeployParachute: boolean;
  planeProgress: number;
  safeZonePhase: number;
  safeZoneStage: SafeZoneStage;
  safeZoneTimer: number;
  safeZoneWarning: string;
  isOutsideSafeZone: boolean;
  distanceToZoneEdge: number;
  recentEliminations: BattleRoyaleEngine['recentEliminations'];
  result: MatchResult | null;
}

interface GameHudProps {
  engineRef: React.MutableRefObject<BattleRoyaleEngine>;
  hud: HudSnapshot;
  tpsHud: TpsHudState;
  gameState: 'playing' | 'paused' | 'gameover';
  isFullMapOpen: boolean;
  isSpectating: boolean;
  spectateSpeed: 1 | 4;
  muted: boolean;
  onJump: () => void;
  onDeployParachute: () => void;
  onSkipPrep: () => void;
  onToggleMap: () => void;
  onPlacePin: (x: number, z: number) => void;
  onClearPin: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onOpenCSharpModal: () => void;
  onOpenSettings: () => void;
  onOpenInventory: () => void;
  onStartSpectate: () => void;
  onToggleSpectateSpeed: () => void;
  onRespawn: () => void;
  onJoystickMove: (dx: number, dy: number) => void;
  onLookDrag: (dx: number, dy: number) => void;
  onFireStart: () => void;
  onFireEnd: () => void;
  onToggleAim: () => void;
  onCrouch: () => void;
  onProne: () => void;
  onReload: () => void;
  onInteract: () => void;
  onVehicleToggle: () => void;
  onSelectWeapon: (slot: 0 | 1) => void;
  onUseMedkit: () => void;
  onUseArmorPlate: () => void;
  onUseAdrenaline: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function GameHud({
  engineRef,
  hud,
  tpsHud,
  gameState,
  isFullMapOpen,
  isSpectating,
  spectateSpeed,
  muted,
  onJump,
  onDeployParachute,
  onSkipPrep,
  onToggleMap,
  onPlacePin,
  onClearPin,
  onTogglePause,
  onToggleMute,
  onRestart,
  onReturnTitle,
  onOpenCSharpModal,
  onOpenSettings,
  onOpenInventory,
  onStartSpectate,
  onToggleSpectateSpeed,
  onRespawn,
  onJoystickMove,
  onLookDrag,
  onFireStart,
  onFireEnd,
  onToggleAim,
  onCrouch,
  onProne,
  onReload,
  onInteract,
  onVehicleToggle,
  onSelectWeapon,
  onUseMedkit,
  onUseArmorPlate,
  onUseAdrenaline,
}: GameHudProps) {
  const activeActor = hud.localHuman && hud.localHuman.state !== 'ELIMINATED' ? hud.localHuman : hud.spectatedPlayer;
  const hpPct = activeActor ? Math.max(0, Math.min(100, Math.round((activeActor.health / activeActor.maxHealth) * 100))) : 0;
  const armorPct = Math.max(0, Math.min(100, Math.round((tpsHud.armor / Math.max(1, tpsHud.maxArmor)) * 100)));

  const stateLabel =
    hud.matchPhase === 'PREPARATION'
      ? 'PREPARATION'
      : activeActor?.state === 'IN_AIRPLANE'
        ? 'IN AIRPLANE'
        : activeActor?.state === 'SKYDIVING'
          ? 'SKYDIVING'
          : activeActor?.state === 'PARACHUTING'
            ? 'PARACHUTE'
            : activeActor?.state === 'ON_GROUND'
              ? tpsHud.currentVehicle
                ? 'DRIVING'
                : tpsHud.stance
              : 'ELIMINATED';

  const isLocalWinner =
    hud.result !== null && hud.localHuman !== null && hud.result.winnerPlayerId === hud.localHuman.id;

  const canGroundCombat =
    gameState === 'playing' &&
    !isSpectating &&
    hud.localHuman?.state === 'ON_GROUND' &&
    !tpsHud.currentVehicle;

  const activeWeapon = tpsHud.weapons[tpsHud.activeSlot];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Peripheral storm damage vignette when outside Safe Zone */}
      {hud.isOutsideSafeZone && hud.matchPhase !== 'PREPARATION' && gameState === 'playing' && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-200"
          style={{
            boxShadow: 'inset 0 0 90px 28px rgba(220, 38, 38, 0.45)',
          }}
        />
      )}

      {/* ADS Scope Vignette + Dynamic TPS Crosshair */}
      {canGroundCombat && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
          {tpsHud.isAiming && (activeWeapon.scope === 'scope_2x' || activeWeapon.scope === 'scope_4x') ? (
            <div className="relative w-52 h-52 rounded-full border-2 border-sky-400/80 shadow-[0_0_0_9999px_rgba(7,11,16,0.52)] flex items-center justify-center">
              <div className="w-full h-px bg-sky-400/40 absolute" />
              <div className="h-full w-px bg-sky-400/40 absolute" />
              <div className="w-2 h-2 rounded-full bg-red-500" />
            </div>
          ) : (
            <div
              className={`relative flex items-center justify-center transition-transform duration-75 ${
                tpsHud.isAiming ? 'scale-75' : 'scale-100'
              }`}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-white shadow" />
              <div className="absolute -top-3 w-0.5 h-2 bg-white/85" />
              <div className="absolute -bottom-3 w-0.5 h-2 bg-white/85" />
              <div className="absolute -left-3 h-0.5 w-2 bg-white/85" />
              <div className="absolute -right-3 h-0.5 w-2 bg-white/85" />
            </div>
          )}

          {tpsHud.hitmarkerActive && (
            <div className="absolute w-6 h-6 pointer-events-none">
              <span className="absolute inset-0 rotate-45 border-t-2 border-amber-400" />
              <span className="absolute inset-0 -rotate-45 border-t-2 border-amber-400" />
            </div>
          )}
        </div>
      )}

      {/* Top Row Perimeter Clusters */}
      <div className="flex items-start justify-between gap-2 sm:gap-4 p-3 sm:p-4">
        {/* Top-Left: Alive Count, Kills, Region, HP & Armor Bars */}
        <div className="pointer-events-auto flex flex-col gap-1.5 bg-[#0B1117]/90 border border-slate-700/70 rounded-lg px-3 py-2.5 sm:px-4 sm:py-3 min-w-[172px] sm:min-w-[228px] shadow-lg">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <div className="text-[10px] font-semibold tracking-wider text-slate-400">ALIVE</div>
              <div className="font-display text-2xl font-extrabold text-slate-50 font-mono-tabular leading-none">
                {hud.aliveCount}
                <span className="text-xs font-medium text-slate-400">/{hud.totalPlayers}</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold tracking-wider text-slate-400">KILLS</div>
              <div className="font-display text-2xl font-extrabold text-amber-400 font-mono-tabular leading-none">
                {tpsHud.kills}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold tracking-wider text-slate-400">ALT</div>
              <div className="font-mono-tabular text-sm font-bold text-sky-300 leading-tight">
                {Math.round(activeActor?.altitude ?? 0)}m
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
            <span className="text-sky-300 truncate max-w-[115px]">
              {tpsHud.insideBuildingName ?? tpsHud.currentRegionName}
            </span>
            <span className="text-slate-400">{isSpectating ? `SPEC ${activeActor?.callsign ?? ''}` : stateLabel}</span>
          </div>

          {/* Armor Bar */}
          <div className="h-1.5 w-full rounded bg-slate-800 overflow-hidden">
            <div className="h-full bg-sky-400 transition-all duration-150" style={{ width: `${armorPct}%` }} />
          </div>

          {/* HP Bar */}
          <div>
            <div className="flex items-center justify-between text-[10px] font-mono-tabular text-slate-300 mb-0.5">
              <span>HP {Math.round(activeActor?.health ?? 0)}</span>
              <span>ARMOR {tpsHud.armor}</span>
            </div>
            <div className="h-2 w-full rounded bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  hpPct > 50 ? 'bg-emerald-400' : hpPct > 25 ? 'bg-amber-400' : 'bg-red-500'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Top-Center (Desktop): Preparation / Safe Zone Phase & Warnings */}
        <div className="hidden sm:flex flex-col items-center gap-2 max-w-md">
          {hud.matchPhase === 'PREPARATION' ? (
            <div className="pointer-events-auto flex items-center gap-3 bg-[#0B1117]/92 border border-amber-500/50 rounded-lg px-4 py-2.5 shadow-lg">
              <span className="text-xs font-semibold text-amber-300 font-mono-tabular">
                Match starting in {Math.ceil(hud.prepRemaining)}s
              </span>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSkipPrep();
                }}
                className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                Launch Plane
              </button>
            </div>
          ) : (
            <div className="bg-[#0B1117]/90 border border-slate-700/70 rounded-lg px-4 py-2 text-center shadow-lg">
              <div className="flex items-center justify-center gap-3 text-xs font-mono-tabular">
                <span className="text-sky-300 font-semibold">Zone Phase {hud.safeZonePhase}</span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-200">
                  {hud.safeZoneStage === 'FINALIZED'
                    ? 'Final Collapse'
                    : hud.safeZoneStage === 'SHRINKING'
                      ? `Closing ${Math.ceil(hud.safeZoneTimer)}s`
                      : `Next Shrink ${Math.ceil(hud.safeZoneTimer)}s`}
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-400">{formatTime(hud.elapsedSeconds)}</span>
              </div>
            </div>
          )}

          {hud.safeZoneWarning && (hud.safeZoneStage === 'WARNING' || hud.safeZoneStage === 'SHRINKING') && (
            <div
              role="status"
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-semibold shadow-lg ${
                hud.safeZoneStage === 'SHRINKING'
                  ? 'bg-amber-950/90 border-amber-500/60 text-amber-200'
                  : 'bg-sky-950/90 border-sky-500/60 text-sky-200'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{hud.safeZoneWarning}</span>
            </div>
          )}

          {hud.isOutsideSafeZone && hud.matchPhase !== 'PREPARATION' && (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-red-950/92 border border-red-500/70 text-red-200 text-xs font-semibold shadow-lg">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Outside Safe Zone ({Math.round(hud.distanceToZoneEdge)}m) — Return inside circle</span>
            </div>
          )}
        </div>

        {/* Top-Right: Minimap + Utility Actions + Kill Notifications */}
        <div className="pointer-events-auto flex flex-col items-end gap-2 shrink-0">
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenSettings();
              }}
              aria-label="Graphics and Skin Settings"
              title="Graphics, FPS & Skins"
              className="p-2 rounded-lg bg-[#0B1117]/90 border border-slate-700/70 hover:bg-slate-800 text-slate-200 cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-sky-400" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMap();
              }}
              aria-label="Toggle Tactical Map"
              title="Toggle Map [M]"
              className="inline-flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-2 rounded-lg bg-[#0B1117]/90 border border-slate-700/70 hover:bg-slate-800 text-slate-200 text-xs font-medium cursor-pointer"
            >
              <MapIcon className="w-4 h-4 text-sky-400" />
              <span className="hidden md:inline">Map</span>
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenCSharpModal();
              }}
              aria-label="Inspect C# Source Code"
              title="C# Source & GitHub CI"
              className="inline-flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-2 rounded-lg bg-[#0B1117]/90 border border-slate-700/70 hover:bg-slate-800 text-slate-200 text-xs font-medium cursor-pointer"
            >
              <FolderGit2 className="w-4 h-4 text-amber-400" />
              <span className="hidden md:inline">C# Code</span>
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="p-2 rounded-lg bg-[#0B1117]/90 border border-slate-700/70 hover:bg-slate-800 text-slate-200 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onTogglePause();
              }}
              aria-label="Pause match"
              className="p-2 rounded-lg bg-[#0B1117]/90 border border-slate-700/70 hover:bg-slate-800 text-slate-200 cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              aria-label="Restart match"
              className="p-2 rounded-lg bg-[#0B1117]/90 border border-slate-700/70 hover:bg-slate-800 text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMap();
            }}
            aria-label="Expand tactical radar map"
            className="hidden sm:block rounded-lg overflow-hidden border border-slate-700/75 shadow-lg cursor-pointer hover:border-sky-400/70 transition-colors"
          >
            <RadarMapCanvas
              engineRef={engineRef}
              size={148}
              activePin={tpsHud.activePin}
            />
          </button>

          {/* Kill Notification Feed */}
          <div className="hidden md:flex flex-col items-end gap-1 max-w-[240px]">
            {tpsHud.killFeed.slice(0, 3).map((kf) => (
              <div
                key={kf.id}
                className="px-2.5 py-1 rounded bg-[#0B1117]/88 border border-slate-700/70 text-[11px] font-mono-tabular text-slate-200 truncate max-w-full"
              >
                <span className="text-amber-400 font-semibold">{kf.killer}</span> [{kf.weapon}] {kf.victim}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Safe Zone Strip */}
      <div className="sm:hidden flex flex-col items-center gap-1.5 px-3">
        {hud.matchPhase === 'PREPARATION' ? (
          <div className="pointer-events-auto flex items-center gap-2.5 bg-[#0B1117]/90 border border-amber-500/50 rounded-lg px-3 py-1.5 shadow">
            <span className="text-[11px] font-semibold text-amber-300 font-mono-tabular">
              Starting in {Math.ceil(hud.prepRemaining)}s
            </span>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onSkipPrep();
              }}
              className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[11px] font-bold cursor-pointer"
            >
              Launch
            </button>
          </div>
        ) : (
          <div className="bg-[#0B1117]/90 border border-slate-700/70 rounded-lg px-3 py-1.5 text-[11px] font-mono-tabular text-slate-200 shadow">
            Zone {hud.safeZonePhase} ·{' '}
            {hud.safeZoneStage === 'FINALIZED'
              ? 'Final Collapse'
              : hud.safeZoneStage === 'SHRINKING'
                ? `Closing ${Math.ceil(hud.safeZoneTimer)}s`
                : `Shrink ${Math.ceil(hud.safeZoneTimer)}s`}
          </div>
        )}
      </div>

      {/* Touch Joystick, Right Camera Look Pad, and Mobile Combat Controls */}
      {gameState === 'playing' && !isFullMapOpen && (
        <MobileTouchControls
          stance={tpsHud.stance}
          isAiming={tpsHud.isAiming}
          canShoot={canGroundCombat}
          nearbyDoorLabel={tpsHud.nearbyDoorLabel}
          nearbyLootLabel={tpsHud.nearbyLoot ? `Loot ${tpsHud.nearbyLoot.label} [F]` : null}
          nearbyVehicle={tpsHud.nearbyVehicle}
          currentVehicle={tpsHud.currentVehicle}
          onJoystickMove={onJoystickMove}
          onLookDrag={onLookDrag}
          onFireStart={onFireStart}
          onFireEnd={onFireEnd}
          onToggleAim={onToggleAim}
          onJump={onJump}
          onCrouch={onCrouch}
          onProne={onProne}
          onReload={onReload}
          onOpenInventory={onOpenInventory}
          onInteract={onInteract}
          onVehicleToggle={onVehicleToggle}
        />
      )}

      {/* Bottom-Center Contextual Jump / Parachute / Weapon & Ammo HUD */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 pointer-events-auto">
        {hud.localHuman?.state === 'IN_AIRPLANE' && hud.matchPhase !== 'PREPARATION' && (
          <button
            type="button"
            tabIndex={-1}
            disabled={!hud.canJump}
            onClick={(e) => {
              e.currentTarget.blur();
              onJump();
            }}
            className={`px-6 py-3 rounded-lg font-display font-bold text-sm tracking-wide shadow-lg transition-colors whitespace-nowrap cursor-pointer ${
              hud.canJump
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800/90 text-slate-400 border border-slate-700 cursor-not-allowed'
            }`}
          >
            {hud.canJump ? 'Jump from Plane [Space]' : `Entering Drop Corridor (${Math.round(hud.planeProgress * 100)}%)`}
          </button>
        )}

        {hud.canDeployParachute && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onDeployParachute();
            }}
            className="px-6 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm tracking-wide shadow-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Deploy Parachute [Space]
          </button>
        )}

        {/* Weapon HUD + Ammo Counter + Quick Heal/Armor */}
        {canGroundCombat && (
          <div className="hidden sm:flex items-center gap-2.5 bg-[#0B1117]/92 border border-slate-700/80 rounded-xl px-3.5 py-2 shadow-xl">
            <div className="flex items-center gap-1.5">
              {([0, 1] as const).map((slot) => {
                const w = tpsHud.weapons[slot];
                const active = tpsHud.activeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectWeapon(slot);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-left cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 border-sky-400 text-slate-50'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-[10px] font-mono">{slot + 1} · {w.spec.name}</div>
                    <div className="text-xs font-mono-tabular font-bold text-amber-300">
                      {w.ammoInMag}/{w.reserveAmmo}
                    </div>
                  </button>
                );
              })}
            </div>

            {tpsHud.isReloading && (
              <div className="w-20 h-2 rounded bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-400"
                  style={{ width: `${Math.round(tpsHud.reloadProgress * 100)}%` }}
                />
              </div>
            )}

            <div className="flex items-center gap-1.5 pl-2 border-l border-slate-800">
              <button
                type="button"
                tabIndex={-1}
                disabled={tpsHud.inventory.medkits <= 0}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onUseMedkit();
                }}
                title="Use Medkit"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 disabled:opacity-40 text-xs font-mono-tabular text-emerald-300 cursor-pointer"
              >
                <HeartPulse className="w-3.5 h-3.5" />
                {tpsHud.inventory.medkits}
              </button>
              <button
                type="button"
                tabIndex={-1}
                disabled={tpsHud.inventory.armorPlates <= 0}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onUseArmorPlate();
                }}
                title="Equip Armor Plate"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 disabled:opacity-40 text-xs font-mono-tabular text-sky-300 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                {tpsHud.inventory.armorPlates}
              </button>
              <button
                type="button"
                tabIndex={-1}
                disabled={tpsHud.inventory.adrenaline <= 0}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onUseAdrenaline();
                }}
                title="Use Adrenaline Stim"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-teal-400 disabled:opacity-40 text-xs font-mono-tabular text-teal-300 cursor-pointer"
              >
                <Syringe className="w-3.5 h-3.5" />
                {tpsHud.inventory.adrenaline}
              </button>
            </div>
          </div>
        )}

        {isSpectating && hud.result === null && (
          <div className="flex items-center gap-3 bg-[#0B1117]/92 border border-slate-700 rounded-lg px-4 py-2.5 shadow-lg">
            <span className="text-xs font-medium text-slate-300">
              Spectating · {hud.aliveCount} players remaining
            </span>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleSpectateSpeed();
              }}
              className="px-2.5 py-1 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold font-mono-tabular cursor-pointer"
            >
              Speed {spectateSpeed}x
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="px-2.5 py-1 rounded border border-slate-600 hover:bg-slate-800 text-slate-200 text-xs font-medium cursor-pointer"
            >
              New Match
            </button>
          </div>
        )}
      </div>

      {/* Full Tactical Map Overlay */}
      {isFullMapOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full Arena Tactical Map"
          className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4 pointer-events-auto"
        >
          <div className="flex flex-col gap-3 bg-[#0B1117] border border-slate-700 rounded-xl p-4 shadow-2xl max-w-lg w-full">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-slate-100">Pulau Nawasena Tactical Map (4000m × 4000m)</h2>
                <p className="text-xs text-slate-400 font-mono-tabular">
                  Zone Phase {hud.safeZonePhase} · Radius {Math.round(engineRef.current.safeZone.currentRadius)}m · Alive{' '}
                  {hud.aliveCount}/{hud.totalPlayers}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleMap}
                aria-label="Close Tactical Map"
                className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center rounded-lg overflow-hidden border border-slate-800">
              <RadarMapCanvas
                engineRef={engineRef}
                size={420}
                showGridLabels
                activePin={tpsHud.activePin}
                onPlacePin={onPlacePin}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
              <span>Click map to set Landing Pin · Blue: Safe Zone · Green: You</span>
              {tpsHud.activePin && (
                <button
                  type="button"
                  onClick={onClearPin}
                  className="px-2 py-0.5 rounded border border-orange-500/40 bg-orange-950/40 text-orange-300 hover:bg-orange-900/50 cursor-pointer"
                >
                  Clear Pin ({Math.round(tpsHud.activePin.x)}, {Math.round(tpsHud.activePin.z)})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {gameState === 'paused' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Match Paused"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 pointer-events-auto"
        >
          <div className="w-full max-w-sm bg-[#0F1722] border border-slate-700 rounded-xl p-6 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-slate-100 mb-1">Match Paused</h2>
            <p className="text-xs text-slate-400 mb-6 font-mono-tabular">
              Alive {hud.aliveCount}/{hud.totalPlayers} · Kills {tpsHud.kills} · Elapsed {formatTime(hud.elapsedSeconds)}
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onTogglePause}
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Resume Match
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium cursor-pointer"
              >
                Graphics, FPS &amp; Skins
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium cursor-pointer"
              >
                Restart Match
              </button>
              <button
                type="button"
                onClick={onOpenCSharpModal}
                className="w-full py-2.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-200 text-sm font-medium cursor-pointer"
              >
                Inspect C# Project
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="w-full py-2.5 rounded-lg text-slate-400 hover:text-slate-200 text-sm font-medium cursor-pointer"
              >
                Return to Title
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory (LAST STAND WINNER) or Elimination Results Modal */}
      {gameState === 'gameover' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Match Results"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 pointer-events-auto"
        >
          <div className="w-full max-w-md bg-[#0F1722] border border-slate-700 rounded-xl p-7 shadow-2xl">
            {hud.result ? (
              <>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-400">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-mono text-amber-400 font-semibold tracking-wider">
                      MATCH COMPLETE
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-slate-50">
                      {hud.result.announcementText}
                    </h2>
                  </div>
                </div>

                <p className="text-sm text-slate-300 mb-6">
                  {isLocalWinner
                    ? `You outlasted all ${hud.result.totalParticipants} participants with ${tpsHud.kills} eliminations.`
                    : `${hud.result.winnerCallsign} claimed victory as the sole survivor of ${hud.result.totalParticipants} players.`}
                </p>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="p-3 rounded-lg bg-[#0B1117] border border-slate-800">
                    <div className="text-[11px] text-slate-400">YOUR RANK</div>
                    <div className="font-display text-xl font-bold text-slate-50 font-mono-tabular">
                      #{hud.result.localPlayerPlacement}/{hud.result.totalParticipants}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B1117] border border-slate-800">
                    <div className="text-[11px] text-slate-400">KILLS</div>
                    <div className="font-display text-xl font-bold text-amber-400 font-mono-tabular">
                      {tpsHud.kills}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B1117] border border-slate-800">
                    <div className="text-[11px] text-slate-400">DURATION</div>
                    <div className="font-display text-xl font-bold text-slate-50 font-mono-tabular">
                      {formatTime(hud.result.matchDurationSeconds)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    data-start="true"
                    onClick={onRestart}
                    className="w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={onReturnTitle}
                    className="w-full py-2.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-200 text-sm font-medium cursor-pointer"
                  >
                    Return to Title
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-xs font-mono text-red-400 font-semibold mb-1">ELIMINATED</div>
                <h2 className="font-display text-2xl font-extrabold text-slate-50 mb-2">
                  Placed #{hud.localHuman?.finalPlacement ?? hud.aliveCount + 1} / {hud.totalPlayers}
                </h2>
                <p className="text-sm text-slate-300 mb-6">
                  {hud.localHuman?.eliminationReason || 'Eliminated in combat'}
                </p>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="p-3 rounded-lg bg-[#0B1117] border border-slate-800">
                    <div className="text-[11px] text-slate-400">SURVIVAL</div>
                    <div className="font-display text-lg font-bold text-slate-50 font-mono-tabular">
                      {formatTime(hud.localHuman?.eliminationTimestamp ?? hud.elapsedSeconds)}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B1117] border border-slate-800">
                    <div className="text-[11px] text-slate-400">KILLS</div>
                    <div className="font-display text-lg font-bold text-amber-400 font-mono-tabular">
                      {tpsHud.kills}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B1117] border border-slate-800">
                    <div className="text-[11px] text-slate-400">ALIVE</div>
                    <div className="font-display text-lg font-bold text-sky-400 font-mono-tabular">
                      {hud.aliveCount}/{hud.totalPlayers}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  {tpsHud.inventory.respawnTokens > 0 && hud.aliveCount > 1 && (
                    <button
                      type="button"
                      onClick={onRespawn}
                      className="w-full py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
                    >
                      Redeploy via Respawn Beacon ({tpsHud.inventory.respawnTokens})
                    </button>
                  )}
                  <button
                    type="button"
                    data-start="true"
                    onClick={onRestart}
                    className="w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={onStartSpectate}
                    className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium cursor-pointer"
                  >
                    Spectate Remaining Match
                  </button>
                  <button
                    type="button"
                    onClick={onReturnTitle}
                    className="w-full py-2.5 rounded-lg text-slate-400 hover:text-slate-200 text-sm font-medium cursor-pointer"
                  >
                    Return to Title
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function computeZoneDistance(engine: BattleRoyaleEngine, player: PlayerAgent | null): number {
  if (!player) return 0;
  return Math.max(0, vecDistance(player.position, engine.safeZone.currentCenter) - engine.safeZone.currentRadius);
}
