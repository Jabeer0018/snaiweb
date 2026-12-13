/** Section identifiers for the course index pages. */
export function Folio({ index }: { index: number }) {
  return (
    <div className="folio-art" aria-hidden="true">
      <svg
        viewBox="0 0 400 148"
        fill="none"
        stroke="currentColor"
        strokeWidth=".7"
      >
        {Array.from({ length: 30 }, (_, i) => {
          const x = 95 + index * 18;
          return (
            <path
              key={i}
              opacity={0.18 + i * 0.02}
              d={
                "M0 " +
                (113 - i * 1.9) +
                " C " +
                x +
                " " +
                (140 - i * 4.6) +
                " 165 " +
                (i * 6 - 22) +
                " 282 " +
                (60 + i * 2) +
                " S 360 " +
                (55 + i * 3) +
                " 412 " +
                (16 + i * 2)
              }
            />
          );
        })}
      </svg>
      <b>.{String(index).padStart(2, "0")}</b>
    </div>
  );
}
