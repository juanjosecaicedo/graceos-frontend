import * as React from "react";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { COLORS, DEFAULT_COLOR, getInitials } from "@/lib/utils";
import { cn } from "cn";

interface UserAvatarProps extends React.ComponentProps<typeof Avatar> {
  name: string;
  avatar?: string;
  className?: string;
  initialsClassName?: string;
  color?: string;
}

const UserAvatar = React.forwardRef<
  React.ComponentRef<typeof Avatar>,
  UserAvatarProps
>(
  (
    { name, avatar, className, color, initialsClassName = "text-xs", ...props },
    ref,
  ) => {
    const initials = getInitials(name)?.toLocaleUpperCase();
    const matchedColor = color
      ? COLORS.find((item) => item.value.toLowerCase() === color.toLowerCase())
      : null;
    const defaultColorItem = COLORS.find(
      (item) => item.value.toLowerCase() === DEFAULT_COLOR.toLowerCase(),
    );

    const backgroundColor = matchedColor
      ? matchedColor.bg
      : color
        ? color
        : defaultColorItem?.bg ?? "#B5D4F4";

    const textColor = matchedColor
      ? matchedColor.value
      : color
        ? "#FFFFFF"
        : defaultColorItem?.value ?? "#3B82F6";

    return (
      <Avatar ref={ref} className={cn("h-8 w-8", className)} {...props}>
        {avatar ? (
          <AvatarImage src={avatar} alt={name} />
        ) : (
          <AvatarFallback
            className={cn("font-medium", initialsClassName)}
            style={{ backgroundColor, color: textColor }}
          >
            {initials}
          </AvatarFallback>
        )}
      </Avatar>
    );
  },
);
UserAvatar.displayName = "UserAvatar";

export default UserAvatar;
