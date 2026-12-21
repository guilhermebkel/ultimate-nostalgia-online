type MenuIconProps = { className?: string };

export const MenuIcon = ({ className }: MenuIconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    aria-hidden="true"
    className={className ?? "size-5"}
  >
    <path d="M3 6h18M3 12h18M3 18h18" />
  </svg>
);
