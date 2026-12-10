type BestiadleIconProps = { className?: string };

export const BestiadleIcon = ({ className }: BestiadleIconProps) => (
  <svg
    viewBox="0 0 200 200"
    aria-hidden="true"
    className={className}
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <g stroke="#ff6b3d" strokeWidth="7">
      <path d="M100 26 L158 48 V100 C158 138 134 164 100 176 C66 164 42 138 42 100 V48 Z" />
      <circle cx="100" cy="100" r="38" />
      <circle cx="100" cy="100" r="14" fill="#ff6b3d" />
      <path d="M100 52 V64 M100 136 V148 M52 100 H64 M136 100 H148" />
      <path d="M36 92 C10 90 4 66 14 40 C32 50 42 66 44 84" />
      <path d="M164 92 C190 90 196 66 186 40 C168 50 158 66 156 84" />
    </g>
    <path d="M140 160 L150 170 L168 150" stroke="#5fcb74" strokeWidth="7" />
    <circle cx="150" cy="42" r="5" fill="#f5f0df" />
  </svg>
);
