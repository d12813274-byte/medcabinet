interface AvatarProps {
  src?: string;
  name?: string;
  size?: number;
  className?: string;
}

export default function Avatar({ src, name = '', size = 40, className = '' }: AvatarProps) {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  const colors = ['#00d4aa', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  const color = colors[name.charCodeAt(0) % colors.length] ?? '#00d4aa';

  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold text-white shrink-0 ${className}`}
      style={{ width: size, height: size, background: color + '33', border: `2px solid ${color}40`, color, fontSize: size * 0.38 }}
    >
      {initials || '?'}
    </div>
  );
}
