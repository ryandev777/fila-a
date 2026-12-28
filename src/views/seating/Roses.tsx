const LANDING = [
  { x: -92, y: 29 },
  { x: -46, y: 31 },
  { x: -1, y: 28 },
  { x: 40, y: 31 },
  { x: 98, y: 29 },
]

export const Roses = () =>
  LANDING.map(({ x, y }, index) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(${index * 40 - 60})`}>
      <g className="animate-toss" style={{ animationDelay: `${700 + index * 140}ms` }}>
        <path className="fill-room" d="M0-.7H12V.7H0ZM6 0Q7-4 10-3.5 9-.5 6 0Z" />
        <circle className="fill-velvet-deep" r="3.6" />
        <circle className="fill-velvet-light" cx="-.4" cy="-.4" r="1.7" />
      </g>
    </g>
  ))
