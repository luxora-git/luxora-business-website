'use client';

interface ScenePresetButtonProps {
  icon: string;
  label: string;
  description: string;
  active: boolean;
  onClick: () => void;
}

export default function ScenePresetButton({ icon, label, description, active, onClick }: ScenePresetButtonProps) {
  return (
    <button
      onClick={onClick}
      className="v4x-scene-btn flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-left"
      style={{
        background: active ? '#2C1F14' : 'rgba(44,31,20,0.05)',
        border: active ? '1px solid transparent' : '1px solid rgba(180,140,95,0.14)',
        boxShadow: active ? '0 4px 20px rgba(44,31,20,0.24), 0 0 0 1px rgba(201,162,39,0.15)' : 'none',
      }}
    >
      <span className="text-lg flex-shrink-0">{icon}</span>
      <div>
        <div className="text-[11px] font-semibold leading-tight" style={{ color: active ? '#FDFAF6' : '#2C1F14' }}>
          {label}
        </div>
        <div className="text-[10px] mt-0.5" style={{ color: active ? 'rgba(253,250,246,0.55)' : '#9C7B68' }}>
          {description}
        </div>
      </div>
      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0 v4x-scene-dot" style={{ background: '#C9A227' }} />}
    </button>
  );
}
