export function LiquidGlassDemo() {
  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h2>Liquid Glass Components Demo</h2>
      <p style={{ marginTop: '20px', marginBottom: '30px', color: '#666' }}>
        Liquid Glass components are installed. We'll integrate them gradually.
      </p>
      <div style={{ marginTop: '30px', display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={() => alert('Button clicked!')} style={{
          padding: '10px 20px',
          borderRadius: '8px',
          border: 'none',
          background: '#0891b2',
          color: 'white',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 'bold'
        }}>
          Sample Button
        </button>
      </div>
    </div>
  );
}
