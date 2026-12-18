// A miniature sunset over the bay, drawn in layers from back to front.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
function noise(i) {
  const n = Math.sin(19.731 * i + 89) * 7521.341;
  return n - Math.floor(n);
}
function Skyline({ depth }) {
  return (
    <g fill={depth ? "#271643" : "#762362"}>
      {range(44, (i) => {
        const x = i * 9,
          h = (noise(i + 21 * depth) ** 3 * 42 + 8) * (depth ? 0.83 : 1);
        const w = 6 + noise(i + 52) * 9;
        return (
          <g key={i} transform={`translate(${x} ${108 - h})`}>
            <rect width={w} height={h} />
            {i % 2 === 0 && <rect x="2" y="-3" width={w - 4} height="4" />}
            {i % 3 === 0 && (
              <path
                stroke={depth ? "#271643" : "#762362"}
                strokeWidth=".7"
                d="M4 0v-8"
              />
            )}
            {range(Math.floor(h / 4), (j) => (
              <path
                key={j}
                fill="#ff867c"
                opacity={noise(i * 23 + j) * 0.65}
                d={`M1 ${j * 4 + 1}h${w * noise(j + 12 * i) * 0.85}v1H1Z`}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}
const branch = range(26, (i) => {
  const t = i / 27,
    x = 54 * t,
    y = -53 * t + 47 * t * t;
  const h = (1.5 + Math.sin(t * 3.14) ** 0.6 * 16) * (0.53 + 0.62 * noise(i)),
    dx = 4 + 10 * t;
  return `M${x} ${y}q${dx * 0.36} ${h * 0.2} ${dx * 0.48} ${h}q-3 -${h * 0.55} -${dx * 0.48 + 2} -${h - 1}Z`;
}).join("");
function Palm({ x, y, s, lean = 0 }) {
  return (
    <g
      fill="#100d22"
      transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`}
    >
      <path d="M-2 0Q-4 42 -31 124H-20Q1 40 2 0Z" />
      {[-1, 1].flatMap((side) =>
        range(6, (i) => (
          <g
            key={side + "-" + i}
            transform={`scale(${side} 1) rotate(${-58 + i * 28 + noise(i + side) * 16}) scale(${0.64 + noise(i * 2 + side) * 0.53})`}
          >
            <path d={"M0 2Q27 -25 55 -5Q27 -29 0 0Z" + branch} />
          </g>
        )),
      )}
    </g>
  );
}
export function Art() {
  return (
    <div className="backdrop">
      <svg
        viewBox="0 0 360 150"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stopColor="#522378" />
            <stop offset=".32" stopColor="#ec4188" />
            <stop offset=".56" stopColor="#ff9355" />
            <stop offset=".72" stopColor="#ffbc6e" />
            <stop offset=".72" stopColor="#924280" />
            <stop offset="1" stopColor="#161325" />
          </linearGradient>
          <linearGradient id="sun" x2="0" y2="1">
            <stop stopColor="#fff8ae" />
            <stop offset="1" stopColor="#ffab4d" />
          </linearGradient>
          <mask id="lines">
            <rect width="360" height="150" fill="white" />
            {range(9, (i) => (
              <rect
                key={i}
                x="160"
                y={63 + 5 * i}
                width="150"
                height={0.3 + i * 0.38}
              />
            ))}
          </mask>
        </defs>
        <rect width="360" height="150" fill="url(#sky)" />
        {range(30, (i) => (
          <circle
            key={i}
            cx={noise(i) * 360}
            cy={noise(60 + i) * 39}
            fill="white"
            opacity={noise(43 + i)}
            r=".65"
          />
        ))}
        {range(12, (i) => (
          <path
            key={i}
            d={`M${noise(i + 41) * 310} ${30 + noise(i + 8) * 55}l${noise(i + 10) * 98} -2l-32 3z`}
            fill="#ff91a3"
            opacity=".45"
          />
        ))}
        <circle cx="236" cy="73" r="43" fill="url(#sun)" mask="url(#lines)" />
        <Skyline depth={0} />
        <Skyline depth={1} />
        {range(90, (i) => (
          <rect
            key={i}
            x={125 + noise(i) * 230}
            y={108 + noise(2 * i) * 28}
            height=".85"
            width={noise(i + 4) * 25}
            fill="#ff9b72"
            opacity={noise(i + 3) * 0.63}
          />
        ))}
        <Palm x={334} y={67} s={0.65} lean={-12} />
        <Palm x={279} y={80} s={0.5} lean={-7} />
        <Palm x={309} y={30} s={1.15} lean={-22} />
        <Palm x={358} y={63} s={0.83} lean={9} />
        <path
          d="M205 142Q266 128 289 118L319 113L360 101V150H205"
          fill="#100d22"
        />
      </svg>
    </div>
  );
}
