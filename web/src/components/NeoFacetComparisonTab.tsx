import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  alignNeoFacets,
  facetMapsFromProfile,
  groupByDomain,
  neoCoverage,
  NEO_FACETS,
} from "./neoFacetAlignment";

const INSTRUMENTS = [
  { key: "neo120", label: "IPIP-NEO-120", detail: "4 items per facet", color: "#d97706" },
  { key: "neo300", label: "IPIP-NEO-300", detail: "10 items per facet", color: "#2563eb" },
] as const;

/** Row height per facet; two 10px bars plus spacing. */
const ROW_HEIGHT = 34;
const AXIS_HEIGHT = 30;

// Grouped horizontal bars, one small chart per domain: at phone width a
// 30-spoke radar has no room for its facet labels, while a horizontal bar
// keeps each label on its own line and reads the gap as a length difference.
export function NeoFacetComparisonTab({ facetScores }: { facetScores: unknown }) {
  const { neo120, neo300 } = facetMapsFromProfile(facetScores);
  const rows = alignNeoFacets(neo120, neo300);
  const coverage = neoCoverage(rows);
  const missing = INSTRUMENTS.filter((i) => coverage[i.key] === 0).map((i) => i.label);
  const oneSided = NEO_FACETS.length - coverage.both;

  return (
    <>
      <h2 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>Big Five Facets: IPIP-NEO-120 vs IPIP-NEO-300</h2>
      {missing.length > 0 ? (
        <div
          role="status"
          style={{
            padding: "1.25rem",
            border: "1px dashed #d1d5db",
            borderRadius: "0.5rem",
            background: "#f9fafb",
            color: "#4b5563",
            fontSize: "0.875rem",
          }}
        >
          <strong>No facet comparison for this profile.</strong> It has no facet scores from {missing.join(" or ")}.
          The comparison needs facet scores from both IPIP-NEO-120 and IPIP-NEO-300, which the Heavy tier collects.
        </div>
      ) : (
        <>
          <p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "0.75rem" }}>
            The two instruments score the same 30 facets; each facet shows both scores side by side, grouped by domain.
          </p>
          <p data-testid="neo-gap-note" style={{ color: "#6b7280", fontSize: "0.8rem", marginBottom: "1rem" }}>
            A gap between a facet's two bars is measurement disagreement: the instruments use different items (4 vs 10 per
            facet) and were answered in separate sittings.
          </p>

          <div
            aria-label="Legend"
            style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem 1.25rem", fontSize: "0.8rem", marginBottom: "1.25rem" }}
          >
            {INSTRUMENTS.map((i) => (
              <span key={i.key} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ width: 12, height: 12, borderRadius: 2, background: i.color, flexShrink: 0 }} />
                <strong style={{ color: "#374151" }}>{i.label}</strong>
                <span style={{ color: "#9ca3af" }}>({i.detail})</span>
              </span>
            ))}
          </div>

          {groupByDomain(rows).map((group) => (
            <section key={group.domain} aria-label={`${group.label} facets`} style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1rem", marginBottom: "0.25rem" }}>{group.label}</h3>
              <ResponsiveContainer width="100%" height={group.rows.length * ROW_HEIGHT + AXIS_HEIGHT}>
                <BarChart
                  data={group.rows.map((r) => ({
                    name: r.name,
                    neo120: r.neo120 === null ? null : Math.round(r.neo120),
                    neo300: r.neo300 === null ? null : Math.round(r.neo300),
                  }))}
                  layout="vertical"
                  barGap={1}
                  margin={{ top: 4, right: 12, bottom: 0, left: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} fontSize={11} />
                  <YAxis type="category" dataKey="name" width={124} fontSize={11} interval={0} />
                  <Tooltip formatter={(value) => (value === null || value === undefined ? "—" : value)} />
                  {INSTRUMENTS.map((i) => (
                    <Bar
                      key={i.key}
                      dataKey={i.key}
                      name={i.label}
                      fill={i.color}
                      radius={[0, 3, 3, 0]}
                      barSize={10}
                      isAnimationActive={false}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </section>
          ))}

          {oneSided > 0 && (
            <p style={{ color: "#9ca3af", fontSize: "0.75rem" }}>
              {oneSided} of {NEO_FACETS.length} facets have a score from only one instrument; the other bar is absent, not zero.
            </p>
          )}
        </>
      )}
    </>
  );
}
