"use client";

import { useState, type CSSProperties } from "react";

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "OM";
}

function AvatarImage({ name, size, src }: { name: string; size: number; src: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) return <span>{initials(name)}</span>;
  return (
    // The authenticated avatar route cannot be fetched safely by Next's anonymous image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      height={size}
      onError={() => setFailed(true)}
      src={src}
      width={size}
    />
  );
}

export function ProfileAvatar({
  className,
  name,
  size = 32,
  src,
}: {
  className?: string;
  name: string;
  size?: number;
  src?: string | null;
}) {
  const style = { "--profile-avatar-size": `${size}px` } as CSSProperties;

  return (
    <span aria-hidden="true" className={`portal-profile-avatar ${className ?? ""}`} style={style}>
      {src ? (
        <AvatarImage key={src} name={name} size={size} src={src} />
      ) : (
        <span>{initials(name)}</span>
      )}
    </span>
  );
}
