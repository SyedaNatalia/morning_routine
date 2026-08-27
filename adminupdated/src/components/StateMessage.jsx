export function Loading({ label = 'Loading…' }) {
  return <div className="state-msg">{label}</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-msg">
      {message || 'Something went wrong.'}
      {onRetry && (
        <div>
          <button className="retry-btn" onClick={onRetry}>Retry</button>
        </div>
      )}
    </div>
  );
}
