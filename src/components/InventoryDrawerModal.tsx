import { Backpack, HeartPulse, Shield, Syringe, X } from 'lucide-react';
import { TpsHudState } from '../game3d/types3d';

interface InventoryDrawerModalProps {
  isOpen: boolean;
  tpsHud: TpsHudState;
  onSelectWeapon: (slot: 0 | 1) => void;
  onCycleScope: () => void;
  onUseMedkit: () => void;
  onUseArmorPlate: () => void;
  onUseAdrenaline: () => void;
  onClose: () => void;
}

export function InventoryDrawerModal({
  isOpen,
  tpsHud,
  onSelectWeapon,
  onCycleScope,
  onUseMedkit,
  onUseArmorPlate,
  onUseAdrenaline,
  onClose,
}: InventoryDrawerModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tactical Inventory and Attachments"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 pointer-events-auto"
    >
      <div className="w-full max-w-lg bg-[#0F1722] border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#0B1117] border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Backpack className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-bold text-slate-100">Tactical Inventory &amp; Gear</h2>
              <div className="text-[11px] font-mono text-slate-400">
                Helmet Lv.{tpsHud.inventory.helmetLevel} · Backpack Lv.{tpsHud.inventory.backpackLevel}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inventory"
            className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Equipped Weapons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {([0, 1] as const).map((slot) => {
              const w = tpsHud.weapons[slot];
              const isActive = tpsHud.activeSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onSelectWeapon(slot)}
                  className={`p-3.5 rounded-lg border text-left cursor-pointer ${
                    isActive
                      ? 'bg-sky-500/15 border-sky-400 text-slate-50'
                      : 'bg-[#0B1117] border-slate-800 text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>SLOT {slot + 1}</span>
                    <span>{w.spec.ammoType}</span>
                  </div>
                  <div className="font-display text-sm font-bold">{w.spec.name}</div>
                  <div className="text-xs font-mono-tabular text-amber-300 mt-1">
                    {w.ammoInMag} / {w.reserveAmmo}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1.5">
                    Optic: {w.scope} · Muzzle: {w.muzzle} · Mag: {w.mag}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Attachments Quick Toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#0B1117] border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-slate-200">Active Weapon Optic</div>
              <div className="text-[11px] text-slate-400">
                Owned Scopes: {tpsHud.inventory.scopesOwned.join(', ')}
              </div>
            </div>
            <button
              type="button"
              onClick={onCycleScope}
              className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer"
            >
              Switch Optic
            </button>
          </div>

          {/* Medical, Armor, Adrenaline & Respawn Supplies */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              disabled={tpsHud.inventory.medkits <= 0}
              onClick={onUseMedkit}
              className="p-3 rounded-lg bg-[#0B1117] border border-slate-800 hover:border-emerald-500/60 disabled:opacity-45 text-left cursor-pointer"
            >
              <HeartPulse className="w-4 h-4 text-emerald-400 mb-1" />
              <div className="text-xs font-semibold text-slate-100">Medkit ({tpsHud.inventory.medkits})</div>
              <div className="text-[11px] text-slate-400">Heal +45 HP</div>
            </button>

            <button
              type="button"
              disabled={tpsHud.inventory.armorPlates <= 0}
              onClick={onUseArmorPlate}
              className="p-3 rounded-lg bg-[#0B1117] border border-slate-800 hover:border-sky-500/60 disabled:opacity-45 text-left cursor-pointer"
            >
              <Shield className="w-4 h-4 text-sky-400 mb-1" />
              <div className="text-xs font-semibold text-slate-100">Armor ({tpsHud.inventory.armorPlates})</div>
              <div className="text-[11px] text-slate-400">Shield +50</div>
            </button>

            <button
              type="button"
              disabled={tpsHud.inventory.adrenaline <= 0}
              onClick={onUseAdrenaline}
              className="p-3 rounded-lg bg-[#0B1117] border border-slate-800 hover:border-teal-400/60 disabled:opacity-45 text-left cursor-pointer"
            >
              <Syringe className="w-4 h-4 text-teal-400 mb-1" />
              <div className="text-xs font-semibold text-slate-100">Stim ({tpsHud.inventory.adrenaline})</div>
              <div className="text-[11px] text-slate-400">+18% Speed</div>
            </button>

            <div className="p-3 rounded-lg bg-[#0B1117] border border-slate-800">
              <div className="text-[11px] font-mono text-amber-400 mb-1">REDEPLOY</div>
              <div className="text-xs font-semibold text-slate-100">Beacons: {tpsHud.inventory.respawnTokens}</div>
              <div className="text-[11px] text-slate-400">Auto-avail</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

