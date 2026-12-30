import * as React from "react";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { COLORS, DEFAULT_COLOR, getInitials } from "@/lib/utils";
import { cn } from "cn";

interface UserAvatarProps extends Omit<React.ComponentProps<typeof Avatar>, "color"> {
  name: string;
  avatar?: string | null;
  className?: string;
  initialsClassName?: string;
  color?: string | null;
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

    // The palette color on its own tint is under 3:1; darkened it passes 4.5:1.
    const textColor = !matchedColor && color
      ? "#FFFFFF"
      : `color-mix(in srgb, ${(matchedColor ?? defaultColorItem)?.value ?? "#3B82F6"} 45%, black)`;

    return (
      <Avatar ref={ref} className={cn("h-8 w-8", className)} {...props}>
        {avatar ? <AvatarImage src={avatar} alt={name} /> : null}
        <AvatarFallback
          className={cn("font-medium", initialsClassName)}
          style={{ backgroundColor, color: textColor }}
        >
          {initials}
        </AvatarFallback>
      </Avatar>
    );
  },
);
UserAvatar.displayName = "UserAvatar";

export default UserAvatar;
