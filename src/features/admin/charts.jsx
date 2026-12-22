import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatDate, formatDay } from '../../lib/format';

// Checked for colour blindness and contrast; always used in this order.
const COLORS = ['#e25a08', '#2563c9', '#0d9488'];
const INK = 'var(--ink-soft)';
const TICK = { fontSize: 12, fill: INK };
const GRID = 'var(--line)';
const TOOLTIP = { border: `1px solid ${GRID}`, borderRadius: 8, background: 'var(--surface)', color: 'var(--ink)' };

const legendText = (value) => <span style={{ color: INK }}>{value}</span>;

// The same numbers for screen readers and for anyone who prefers a table
const ChartTable = ({ label, rows, nameKey, nameLabel, series, formatName = (value) => value }) => (
  <details className="chart-table">
    <summary>Show as a table</summary>
    <div className="ui-table">
      <table>
        <caption className="visually-hidden">{label}</caption>
        <thead><tr><th scope="col">{nameLabel}</th>{series.map(({ key, name }) => <th key={key} scope="col">{name}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[nameKey]}>
              <td data-label={nameLabel}>{formatName(row[nameKey])}</td>
              {series.map(({ key, name }) => <td key={key} data-label={name}>{row[key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
);

// Change over time. `series`: [{ key, name }]
export const TrendChart = ({ label, rows, series, period }) => (
  <figure className="chart" aria-label={label}>
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: -20 }}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="date" tickFormatter={formatDay} tick={TICK} tickLine={false} axisLine={{ stroke: GRID }} minTickGap={40} />
        <YAxis allowDecimals={false} tick={TICK} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={TOOLTIP} labelFormatter={(date) => `${period} ${formatDate(date)}`} />
        {series.length > 1 && <Legend iconType="plainline" formatter={legendText} />}
        {series.map(({ key, name }, index) => (
          <Area key={key} type="linear" dataKey={key} name={name} stroke={COLORS[index]} strokeWidth={2} fill={COLORS[index]} fillOpacity={0.1} activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }} isAnimationActive={false} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
    <ChartTable label={label} rows={rows} nameKey="date" nameLabel={period} formatName={formatDate} series={series} />
  </figure>
);

// Comparing named things. One bar per series, longest names on the left.
export const BarList = ({ label, rows, nameKey, nameLabel, series, max }) => (
  <figure className="chart" aria-label={label}>
    <ResponsiveContainer width="100%" height={rows.length * (series.length > 1 ? 46 : 38) + (series.length > 1 ? 40 : 10)}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }} barGap={2}>
        <XAxis type="number" domain={[0, max || 'dataMax']} hide />
        <YAxis type="category" dataKey={nameKey} width={130} tick={{ ...TICK, fontSize: 13 }} tickLine={false} axisLine={false} interval={0} />
        <Tooltip contentStyle={TOOLTIP} cursor={{ fill: 'var(--page)' }} />
        {series.length > 1 && <Legend iconType="circle" formatter={legendText} />}
        {series.map(({ key, name }, index) => (
          <Bar key={key} dataKey={key} name={name} fill={COLORS[index]} maxBarSize={16} radius={[0, 4, 4, 0]} isAnimationActive={false}>
            <LabelList dataKey={key} position="right" fill={INK} fontSize={12} />
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
    <ChartTable label={label} rows={rows} nameKey={nameKey} nameLabel={nameLabel} series={series} />
  </figure>
);
