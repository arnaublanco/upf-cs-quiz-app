import { GlassButton } from './liquid-glass';

export function LiquidGlassDemo() {
  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h2>Liquid Glass Components Demo</h2>
      <div style={{ marginTop: '30px', display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <GlassButton onClick={() => alert('Primary clicked!')}>
          Primary Button
        </GlassButton>
        <GlassButton material="tinted" className="bg-slate-600 text-white" onClick={() => alert('Secondary clicked!')}>
          Secondary Button
        </GlassButton>
        <GlassButton disabled>
          Disabled
        </GlassButton>
      </div>
    </div>
  );
}
