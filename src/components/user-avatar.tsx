import * as React from "react";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { getColorBackground, getInitials } from "@/lib/utils";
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
    const backgroundColor = getColorBackground(color);

    return (
      <Avatar ref={ref} className={cn("h-8 w-8", className)} {...props}>
        {avatar ? (
          <AvatarImage src={avatar} alt={name} />
        ) : (
          <AvatarFallback
            className={cn("font-medium", initialsClassName)}
            style={{ backgroundColor, color }}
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
