import Image from "next/image";
import { cn, initials } from "@/lib/utils";

const sizes = {
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-24 text-2xl"
};

export function ProfileAvatar({
  avatarUrl,
  fullName,
  size = "md",
  className
}: {
  avatarUrl: string | null;
  fullName: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-dayglow-yellow font-extrabold text-dayglow-ink",
        sizes[size],
        className
      )}
    >
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt=""
          width={96}
          height={96}
          unoptimized
          className="size-full object-cover"
        />
      ) : (
        initials(fullName)
      )}
    </span>
  );
}
