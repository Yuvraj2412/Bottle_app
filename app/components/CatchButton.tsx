'use client'

type CatchButtonProps = {
  onClick: () => void
  loading: boolean
}

export default function CatchButton({ onClick, loading }: CatchButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="btn btn-primary animate-glow-pulse"
      style={{
        padding: '18px 48px',
        fontSize: '1.1rem',
        fontWeight: 700,
        borderRadius: '28px',
        letterSpacing: '0.01em',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {loading ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
          <span className="animate-bob" style={{ display: 'inline-block' }}>🍾</span>
          Reaching into the sea…
        </span>
      ) : (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.3rem' }}>🌊</span>
          Catch a bottle
        </span>
      )}
    </button>
  )
}
