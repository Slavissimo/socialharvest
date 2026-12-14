import type { SVGProps } from "react";

/**
 * Ikony zo Simple Design System (sada Feather v SDS).
 * Cesty sú prevzaté zo SVG exportu SDS ikon z Figmy, farba sa preberá z textu (currentColor),
 * takže ikony fungujú v svetlom aj tmavom režime bez ďalších úprav.
 */
const icons = {
  clipboard: {
    viewBox: "0 0 16 16",
    d: "M10.667 2.667H12a1.333 1.333 0 0 1 1.333 1.333v9.333A1.333 1.333 0 0 1 12 14.667H4a1.333 1.333 0 0 1-1.333-1.334V4A1.333 1.333 0 0 1 4 2.667h1.333M6 1.333h4c.368 0 .667.299.667.667v1.333A.667.667 0 0 1 10 4H6a.667.667 0 0 1-.667-.667V2c0-.368.299-.667.667-.667Z",
  },
  search: {
    viewBox: "0 0 16 16",
    d: "M14 14l-2.9-2.9M12.667 7.333A5.333 5.333 0 1 1 2 7.333a5.333 5.333 0 0 1 10.667 0Z",
  },
  info: {
    viewBox: "0 0 20 20",
    d: "M10 13.333V10m0-3.333h.008M18.333 10a8.333 8.333 0 1 1-16.666 0 8.333 8.333 0 0 1 16.666 0Z",
  },
  check: { viewBox: "0 0 16 16", d: "M13.333 4 6 11.333 2.667 8" },
  x: { viewBox: "0 0 20 20", d: "M15 5 5 15M5 5l10 10" },
  chevronDown: { viewBox: "0 0 16 16", d: "M4 6l4 4 4-4" },
  menu: { viewBox: "0 0 20 20", d: "M2.5 5h15M2.5 10h15M2.5 15h15" },
  moon: {
    viewBox: "0 0 20 20",
    d: "M17.5 10.658A7.5 7.5 0 1 1 9.342 2.5a5.833 5.833 0 0 0 8.158 8.158Z",
  },
  sun: {
    viewBox: "0 0 20 20",
    d: "M10 .833V2.5m0 15v1.667M3.517 3.517 4.7 4.7m10.6 10.6 1.183 1.183M.833 10H2.5m15 0h1.667M3.517 16.483 4.7 15.3m10.6-10.6 1.183-1.183M14.167 10a4.167 4.167 0 1 1-8.334 0 4.167 4.167 0 0 1 8.334 0Z",
  },
  alertCircle: {
    viewBox: "0 0 20 20",
    d: "M10 6.667V10m0 3.333h.008M18.333 10a8.333 8.333 0 1 1-16.666 0 8.333 8.333 0 0 1 16.666 0Z",
  },
  download: {
    viewBox: "0 0 16 16",
    d: "M14 10v2.667A1.333 1.333 0 0 1 12.667 14H3.333A1.333 1.333 0 0 1 2 12.667V10m2.667-3.333L8 10m0 0 3.333-3.333M8 10V2",
  },
} as const;

export type IconName = keyof typeof icons;

type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  /** Text pre čítačky obrazovky. Bez neho je ikona len dekoratívna. */
  label?: string;
};

export default function Icon({ name, size = 20, label, ...props }: IconProps) {
  const icon = icons[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox={icon.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "info" || name === "alertCircle" ? 2 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
      focusable="false"
      {...props}
    >
      <path d={icon.d} />
    </svg>
  );
}
