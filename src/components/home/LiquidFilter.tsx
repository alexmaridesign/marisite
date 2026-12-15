export function LiquidFilter() {
  return (
    <svg className="liquid-filter-defs" aria-hidden="true" focusable="false">
      <filter
        id="liquid-glass-refraction"
        x="-20%"
        y="-20%"
        width="140%"
        height="140%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.038" numOctaves="2" seed="12" result="grain" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="grain"
          scale="4"
          xChannelSelector="R"
          yChannelSelector="G"
          result="refracted"
        />
        <feGaussianBlur in="refracted" stdDeviation="0.16" result="softened" />
        <feComponentTransfer in="softened">
          <feFuncR type="linear" slope="1.04" intercept="0.01" />
          <feFuncG type="linear" slope="1.04" intercept="0.01" />
          <feFuncB type="linear" slope="1.06" intercept="0.01" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}
