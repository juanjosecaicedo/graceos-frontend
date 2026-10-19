"use client";

import { Avatar, AvatarFallback, AvatarImage, AvatarBadge } from "@/components/ui/avatar";
import { cn } from "cn";

interface ChatAvatarProps {
  name?: string | null;
  avatarUrl?: string | null;
  color?: string | null;
  isOnline?: boolean;
  size?: "default" | "sm" | "lg";
  className?: string;
}

export function ChatAvatar({
  name = "",
  avatarUrl,
  color,
  isOnline,
  size = "default",
  className,
}: ChatAvatarProps) {
  const initials = (name || "?")
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="relative inline-flex shrink-0">
      <Avatar size={size} className={cn("overflow-visible", className)}>
        {avatarUrl ? (
          <AvatarImage src={avatarUrl} alt={name || "Usuario"} />
        ) : null}
        <AvatarFallback
          style={color ? { backgroundColor: color, color: "#ffffff" } : undefined}
          className={cn(!color && "bg-primary/10 text-primary font-semibold")}
        >
          {initials}
        </AvatarFallback>
        {isOnline ? (
          <AvatarBadge className="bg-emerald-500 ring-2 ring-background size-2.5" />
        ) : null}
      </Avatar>
    </div>
  );
}
