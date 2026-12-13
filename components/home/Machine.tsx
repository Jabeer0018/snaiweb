// Isometric terminal and connected blocks drawn on a shared grid.
export function Machine() {
  return (
    <svg
      className="machine"
      viewBox="0 0 350 260"
      aria-hidden="true"
      stroke="#162a5e"
      strokeWidth="2.2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g fill="none" stroke="#7595e6" strokeWidth="1.5" strokeDasharray="5 5">
        <path d="M20 158l67 35 217-112M23 80l248 134 72-40M100 226l219-116M31 184l238-126" />
      </g>
      <path
        fill="#8397eb"
        stroke="none"
        opacity=".26"
        d="M42 172l123 70 151-79-125-65z"
      />
      <path fill="#5069dd" d="M125 60l12-6 145 65-10 84-13 6-145-66z" />
      <path fill="#fafaff" d="M125 60l145 65-11 84-145-66z" />
      <path fill="#192e63" d="M133 74l126 57-8 65-127-57z" />
      <g transform="matrix(1 .45 -.13 1 144 92)" strokeWidth="4" fill="none">
        <path stroke="#81f3ce" d="M0 0l7 6-7 6m13 0h9" />
        <path stroke="#adbfff" d="M0 23h35m10 0h31M0 34h17" />
        <path stroke="#ffca4a" d="M27 34h27" />
        <path stroke="#71d9ff" d="M0 45h36m8 0h10" />
      </g>
      <path fill="#566edd" d="M38 179l76-36 145 66v8l-81 37-140-66z" />
      <path fill="#eef4ff" d="M38 179l76-36 145 66-81 37z" />
      <path fill="#a7bbff" d="M38 179l140 67v8L38 188z" />
      <g
        transform="matrix(1 .46 -1 .46 115 151)"
        fill="#5876ee"
        strokeWidth="1.2"
      >
        {Array.from({ length: 4 }, (_, i) =>
          Array.from({ length: 12 }, (_, j) => (
            <rect
              key={i * 12 + j}
              x={j * 10}
              y={i * 9}
              width="8"
              height="7"
              rx="1"
            />
          )),
        )}
        <rect x="41" y="40" width="38" height="17" rx="3" fill="#c8daff" />
      </g>
      {[
        [68, 85, "#ffc23e", "#ffe58c", "#ec8629"],
        [292, 50, "#557aff", "#a2bdff", "#3255cd"],
        [301, 176, "#51d9b5", "#a8ffe1", "#11aa97"],
      ].map(([x, y, a, b, c], i) => (
        <g
          key={x}
          transform={
            "translate(" + x + " " + y + ") scale(" + (i === 0 ? 1 : 0.72) + ")"
          }
        >
          <path fill={String(a)} d="M-29 0L0 15v34l-29-16z" />
          <path fill={String(c)} d="M29 0L0 15v34l29-16z" />
          <path fill={String(b)} d="M-29 0L0-15 29 0 0 15z" />
        </g>
      ))}
      <g fill="#ffcc46">
        <path d="M197 16q1 14 13 15-12 1-13 15-2-14-13-15 11-1 13-15Z" />
        <path d="M30 128q1 10 9 11-8 1-9 11-1-10-9-11 8-1 9-11Z" />
      </g>
      <g stroke="#5471df" strokeWidth="3" fill="none">
        <path d="M95 36v12m-6-6h12m207 89v12m-6-6h12M225 59v11m-5-5h10" />
      </g>
    </svg>
  );
}
