export default function Avatar({ user, size = 40 }) {
  if (user?.avatar) {
    return (
      <img src={user.avatar} alt={user.display_name || ''}
        className="g-avatar-img"
        style={{ width: size, height: size }}
        onError={e => { e.target.style.display = 'none'; }}
      />
    );
  }
  const initials = (user?.display_name || user?.username || '?')[0].toUpperCase();
  const colors = ['#00E676','#00C2FF','#7C5CFF','#FF5C8A','#FFB300','#26C6DA'];
  const idx = (user?.id || 0) % colors.length;
  return (
    <div className="g-avatar-ph"
      style={{ width: size, height: size, background: colors[idx], fontSize: size * 0.42 }}>
      {initials}
    </div>
  );
}
