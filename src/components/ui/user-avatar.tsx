import { Avatar } from "@heroui/react";
import { initials } from "@/lib/format";

interface UserAvatarProps {
  src?: string | null;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function UserAvatar({ src, name, size = "md", className = "" }: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      {src ? <Avatar.Image src={src} alt={name} /> : null}
      <Avatar.Fallback>{initials(name)}</Avatar.Fallback>
    </Avatar>
  );
}
