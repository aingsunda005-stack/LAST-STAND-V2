import { useState } from 'react';
import { Monitor, Palette, Sliders, X } from 'lucide-react';
import {
  CHARACTER_SKINS,
  CharacterCustomization,
  COSTUME_GEARS,
  GraphicsQuality,
  GraphicsSettings,
  TargetFps,
} from '../game3d/types3d';

interface SettingsAndLoadoutModalProps {
  isOpen: boolean;
  graphics: GraphicsSettings;
  customization: CharacterCustomization;
  onChangeGraphics: (next: GraphicsSettings) => void;
  onChangeCustomization: (next: CharacterCustomization) => void;
  onClose: () => void;
}

const QUALITIES: GraphicsQuality[] = ['Low', 'Medium', 'High', 'Ultra'];
const FPS_OPTIONS: TargetFps[] = [30, 60, 90];

export function SettingsAndLoadoutModal({
  isOpen,
  graphics,
  customization,
  onChangeGraphics,
  onChangeCustomization,
  onClose,
}: SettingsAndLoadoutModalProps) {
  const [tab, setTab] = useState<'graphics' | 'loadout'>('graphics');

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Graphics Settings and Character Customization"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 pointer-events-auto"
    >
      <div className="w-full max-w-xl bg-[#0F1722] border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#0B1117] border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-sky-400" />
            <h2 className="font-display text-lg font-bold text-slate-100">Settings & Character Loadout</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-5 pt-3 bg-[#0D141D] border-b border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setTab('graphics')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'graphics' ? 'bg-sky-500 text-slate-950' : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            <Monitor className="w-4 h-4" />
            Graphics & FPS
          </button>
          <button
            type="button"
            onClick={() => setTab('loadout')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'loadout' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            <Palette className="w-4 h-4" />
            Skin & Costume
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {tab === 'graphics' ? (
            <>
              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2">Graphics Preset (LOD, Shadows, Render Scale)</div>
                <div className="grid grid-cols-4 gap-2">
                  {QUALITIES.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() =>
                        onChangeGraphics({
                          ...graphics,
                          quality: q,
                          shadowsEnabled: q !== 'Low',
                          lodBias: q === 'Low' ? 0.65 : q === 'Medium' ? 0.85 : q === 'High' ? 1.05 : 1.35,
                        })
                      }
                      className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                        graphics.quality === q
                          ? 'bg-sky-500 text-slate-950 border-sky-400'
                          : 'bg-[#0B1117] text-slate-300 border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2">Frame Rate Limit</div>
                <div className="grid grid-cols-3 gap-2">
                  {FPS_OPTIONS.map((fps) => (
                    <button
                      key={fps}
                      type="button"
                      onClick={() => onChangeGraphics({ ...graphics, targetFps: fps })}
                      className={`py-2 rounded-lg text-xs font-bold font-mono-tabular border cursor-pointer ${
                        graphics.targetFps === fps
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-[#0B1117] text-slate-300 border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      {fps} FPS
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-1 border-t border-slate-800">
                <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                  <span>Occlusion & Distance Culling</span>
                  <input
                    type="checkbox"
                    checked={graphics.occlusionCulling}
                    onChange={(e) => onChangeGraphics({ ...graphics, occlusionCulling: e.target.checked })}
                    className="accent-sky-500 w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                  <span>Dynamic Resolution Scaling</span>
                  <input
                    type="checkbox"
                    checked={graphics.dynamicResolution}
                    onChange={(e) => onChangeGraphics({ ...graphics, dynamicResolution: e.target.checked })}
                    className="accent-sky-500 w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                  <span>3D Dynamic Sun Shadows</span>
                  <input
                    type="checkbox"
                    checked={graphics.shadowsEnabled}
                    onChange={(e) => onChangeGraphics({ ...graphics, shadowsEnabled: e.target.checked })}
                    className="accent-sky-500 w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                  <span>Texture Compression & Object Pooling</span>
                  <input
                    type="checkbox"
                    checked={graphics.textureCompression}
                    onChange={(e) => onChangeGraphics({ ...graphics, textureCompression: e.target.checked })}
                    className="accent-sky-500 w-4 h-4"
                  />
                </label>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2">3D Character Skin</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {CHARACTER_SKINS.map((skin) => (
                    <button
                      key={skin.id}
                      type="button"
                      onClick={() => onChangeCustomization({ ...customization, skin: skin.id })}
                      className={`flex items-center gap-3 p-3 rounded-lg border text-left cursor-pointer ${
                        customization.skin === skin.id
                          ? 'bg-sky-500/15 border-sky-400 text-slate-50'
                          : 'bg-[#0B1117] border-slate-800 text-slate-300 hover:bg-slate-800/70'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-white/25"
                        style={{ backgroundColor: `#${skin.accent.toString(16).padStart(6, '0')}` }}
                      />
                      <span className="text-xs font-semibold">{skin.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2">Tactical Costume & Helmet</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {COSTUME_GEARS.map((cost) => (
                    <button
                      key={cost.id}
                      type="button"
                      onClick={() => onChangeCustomization({ ...customization, costume: cost.id })}
                      className={`p-3 rounded-lg border text-left text-xs font-semibold cursor-pointer ${
                        customization.costume === cost.id
                          ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                          : 'bg-[#0B1117] border-slate-800 text-slate-300 hover:bg-slate-800/70'
                      }`}
                    >
                      {cost.name}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
