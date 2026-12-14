import "./Avatar.css";

type AvatarProps = { name: string; size?: "small" | "medium" | "large" };

/** SDS Avatar – varianta s iniciálami. */
export default function Avatar({ name, size = "medium" }: AvatarProps) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, size === "small" ? 1 : 2)
    .map((part) => part[0]?.toLocaleUpperCase("sk"))
    .join("");
  return (
    <span className={`sds-avatar sds-avatar--${size}`} aria-hidden="true">
      {initials}
    </span>
  );
}
