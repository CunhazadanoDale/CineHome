interface BrandLogoProps {
  className?: string;
}

/**
 * Renderiza inline o SVG de `public/images/cine-home-logo.svg` para que
 * `currentColor` herde corretamente a cor clara no tema escuro (header/footer).
 */
export function BrandLogo({ className = 'h-8 w-auto text-white' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 360 72"
      role="img"
      aria-label="Cine Home"
      className={className}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 31 31 10l23 21v29H8Z" />
      </g>
      <path d="m25 27 17 10-17 10Z" fill="#e50914" />
      <text
        x="72"
        y="49"
        fill="currentColor"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="38"
        fontWeight="800"
        letterSpacing="-1.5"
      >
        CINE <tspan fill="#e50914">HOME</tspan>
      </text>
    </svg>
  );
}
