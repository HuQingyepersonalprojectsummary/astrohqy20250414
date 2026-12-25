import React from 'react';

const HeatmapDisplay = () => {
  const heatmapData = [
    { x: 10, y: 15, value: 5 },
    { x: 20, y: 25, value: 2 },
    { x: 30, y: 35, value: 8 },
    { x: 50, y: 50, value: 4 },
    { x: 100, y: 120, value: 1 },
    { x: 150, y: 180, value: 6 }
  ];

  return (
    <div
      style={{
        width: '100%',
        height: '220px',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        backgroundColor: 'var(--surface-color)',
        padding: '1rem 1.25rem',
        position: 'relative',
        boxSizing: 'border-box'
      }}
    >
      <h5
        style={{
          textAlign: 'center',
          color: 'var(--heading-color)',
          margin: '0 0 0.75rem',
          fontSize: '0.95rem'
        }}
      >
        页面活动热力图
      </h5>
      <div
        style={{
          width: '100%',
          height: 'calc(100% - 2.25rem)',
          position: 'relative',
          border: '1px dashed var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--surface-subtle)',
          overflow: 'hidden'
        }}
      >
        {heatmapData.map((point) => (
          <div
            key={`point-${point.x}-${point.y}`}
            style={{
              position: 'absolute',
              left: `${(point.x / 200) * 100}%`,
              top: `${(point.y / 200) * 100}%`,
              width: `${point.value * 2.5}px`,
              height: `${point.value * 2.5}px`,
              backgroundColor: 'var(--accent)',
              opacity: Math.max(0.25, point.value / 10),
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)'
            }}
            title={`活跃度: ${point.value}`}
          />
        ))}
        <p
          style={{
            margin: 0,
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.84rem',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            whiteSpace: 'nowrap'
          }}
        >
          （模拟热力图：圆点大小与透明度代表活动强度）
        </p>
      </div>
    </div>
  );
};

export default HeatmapDisplay;
