import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar"
import { getColorBackground, getInitials } from "@/lib/utils"
import { cn } from "@/lib/utils"

interface UserAvatarProps {
  name: string
  avatar?: string
  className?: string
  initialsClassName?: string
  color?: string
}

export default function UserAvatar({ name, avatar, className, color, initialsClassName = "text-xs" }: UserAvatarProps) {
  const initials = getInitials(name)?.toLocaleUpperCase();
  const backgroundColor = getColorBackground(color)

  return (
    <Avatar className={cn("h-8 w-8", className)}>
      {avatar ? (
        <AvatarImage
          src={avatar}
          alt={name}
        />
      ) : (
        <AvatarFallback className={cn('font-medium', initialsClassName)} style={{ backgroundColor, color }}>
          {initials}
        </AvatarFallback>
      )}
    </Avatar>
  )
}