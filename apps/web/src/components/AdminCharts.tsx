"use client";

type Slice = { label: string; count: number; color: string };
type DayPoint = { day: string; count: number };
type PageHit = { route: string; count: number };

export function VisitsBarGraph({
  days,
  totalVisits,
  todayVisits,
}: {
  days: DayPoint[];
  totalVisits: number;
  todayVisits: number;
}) {
  const maxVal = Math.max(1, ...days.map((d) => d.count));
  const width = 560;
  const height = 190;
  const padL = 28;
  const padR = 12;
  const padT = 22;
  const padB = 30;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;
  const slotW = chartW / Math.max(1, days.length);
  const barW = Math.max(10, Math.min(26, slotW * 0.56));

  const points = days
    .map((d, i) => {
      const cx = padL + i * slotW + slotW / 2;
      const cy = padT + chartH - (d.count / maxVal) * chartH;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="card">
      <div className="section-header" style={{ marginBottom: "0.65rem" }}>
        <div>
          <span className="badge badge-red">Anonymous Visit Analytics (Last 14 Days)</span>
          <h3 style={{ margin: "0.35rem 0 0" }}>Website Traffic & Daily Visits</h3>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <span className="badge badge-dark">Total: {totalVisits}</span>
          <span className="badge">Today: {todayVisits}</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="14-day website visits bar and trend graph"
        style={{ width: "100%", height: "auto", display: "block" }}
      >
        {/* Horizontal guide lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padT + chartH * (1 - ratio);
          const val = Math.round(maxVal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#e4dddf"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 5}
                y={y + 3}
                textAnchor="end"
                fontSize="9"
                fill="#5c5355"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {days.map((d, i) => {
          const barH = (d.count / maxVal) * chartH;
          const x = padL + i * slotW + (slotW - barW) / 2;
          const y = padT + chartH - barH;
          const shortDay = d.day.slice(5);
          return (
            <g key={d.day}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(2, barH)}
                rx="4"
                fill={i === days.length - 1 ? "#b51228" : "#e8b4bd"}
              />
              {d.count > 0 && (
                <text
                  x={x + barW / 2}
                  y={Math.max(12, y - 4)}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill="#111111"
                >
                  {d.count}
                </text>
              )}
              {(i % 2 === 0 || i === days.length - 1) && (
                <text
                  x={x + barW / 2}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="8.5"
                  fill="#5c5355"
                >
                  {shortDay}
                </text>
              )}
            </g>
          );
        })}

        {/* Trend polyline */}
        {days.length > 1 && (
          <polyline
            fill="none"
            stroke="#111111"
            strokeWidth="2"
            strokeLinejoin="round"
            points={points}
          />
        )}
      </svg>
    </div>
  );
}

export function DonutPieChart({
  title,
  subtitle,
  slices,
}: {
  title: string;
  subtitle: string;
  slices: Slice[];
}) {
  const total = slices.reduce((s, item) => s + item.count, 0);
  const r = 54;
  const cx = 74;
  const cy = 74;
  const circ = 2 * Math.PI * r;

  const segments = slices
    .filter((s) => s.count > 0)
    .reduce<Array<Slice & { dash: number; offset: number; pct: number }>>(
      (acc, s) => {
        const frac = total > 0 ? s.count / total : 0;
        const dash = frac * circ;
        const prev = acc[acc.length - 1];
        const nextOffset = prev ? prev.offset + prev.dash : 0;
        acc.push({ ...s, dash, offset: nextOffset, pct: Math.round(frac * 100) });
        return acc;
      },
      [],
    );

  return (
    <div className="card">
      <span className="badge">{subtitle}</span>
      <h3 style={{ margin: "0.2rem 0 0.5rem" }}>{title}</h3>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1.1rem" }}>
        <svg
          width="148"
          height="148"
          viewBox="0 0 148 148"
          role="img"
          aria-label={title}
          style={{ flexShrink: 0 }}
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#f0eaec"
            strokeWidth="22"
          />
          {segments.map((seg) => (
            <circle
              key={seg.label}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="22"
              strokeDasharray={`${seg.dash} ${circ - seg.dash}`}
              strokeDashoffset={-seg.offset}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
          ))}
          <text
            x={cx}
            y={cy - 2}
            textAnchor="middle"
            fontSize="20"
            fontWeight="800"
            fill="#111111"
          >
            {total}
          </text>
          <text
            x={cx}
            y={cy + 14}
            textAnchor="middle"
            fontSize="9.5"
            fill="#5c5355"
          >
            Total
          </text>
        </svg>

        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.4rem", flex: "1 1 150px" }}>
          {slices.map((s) => {
            const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
            return (
              <li
                key={s.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                  fontSize: "0.85rem",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                  <span
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "3px",
                      background: s.color,
                      display: "inline-block",
                      flexShrink: 0,
                    }}
                  />
                  {s.label}
                </span>
                <strong>
                  {s.count} ({pct}%)
                </strong>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function TopPagesChart({ pages }: { pages: PageHit[] }) {
  const maxVal = Math.max(1, ...pages.map((p) => p.count));
  return (
    <div className="card">
      <span className="badge badge-dark">Page Popularity</span>
      <h3 style={{ margin: "0.2rem 0 0.5rem" }}>Top Visited Pages</h3>
      {pages.length === 0 ? (
        <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.9rem" }}>
          No page visits recorded yet. Browse the public site and refresh to see live hit counts.
        </p>
      ) : (
        <div style={{ display: "grid", gap: "0.55rem" }}>
          {pages.map((p) => {
            const pct = Math.max(6, Math.round((p.count / maxVal) * 100));
            return (
              <div key={p.route} style={{ display: "grid", gap: "0.2rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.84rem",
                    fontWeight: 650,
                  }}
                >
                  <code>{p.route}</code>
                  <span>{p.count} visits</span>
                </div>
                <div
                  style={{
                    height: "8px",
                    borderRadius: "999px",
                    background: "#f0eaec",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: "100%",
                      borderRadius: "999px",
                      background: "linear-gradient(90deg, #b51228 0%, #111111 100%)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
