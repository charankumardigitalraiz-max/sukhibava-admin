import React from 'react'

interface AvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
  status?: 'online' | 'offline' | 'busy'
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  size = 'md',
  status,
}) => {
  const getInitials = (n: string) => {
    const parts = n.trim().split(' ')
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return n.slice(0, 2).toUpperCase()
  }

  const sizeStyles = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
  }

  const statusColors = {
    online: 'bg-[#22a360]',
    offline: 'bg-[#b6d4c2]',
    busy: 'bg-[#d97706]',
  }

  // Consistent pleasant soft pastels based on name
  const bgColors = [
    'bg-[#f0fdf4] text-[#166e44] border-[#bcead0]',
    'bg-sky-50 text-sky-700 border-sky-100',
    'bg-[#f0fdf4] text-[#143e2b] border-[#bcead0]',
    'bg-[#fffbeb] text-[#b45309] border-[#fde68a]',
    'bg-purple-50 text-purple-700 border-purple-100',
  ]
  const colorIndex = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % bgColors.length
  const colorClass = bgColors[colorIndex]

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`flex items-center justify-center rounded-full font-medium border ${sizeStyles[size]} ${colorClass}`}
      >
        {getInitials(name)}
      </div>
      {status && (
        <span
          className={`absolute bottom-0 right-0 h-2 w-2 rounded-full ring-2 ring-white ${statusColors[status]}`}
        />
      )}
    </div>
  )
}

