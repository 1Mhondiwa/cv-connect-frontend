import { useState } from 'react';
import { Card, EmptyState, Field, QueryView } from '../../components/ui';
import { humanize } from '../../lib/format';
import { useApi } from '../../lib/queries';
import { BarList, TrendChart } from './charts';

const PERIODS = [[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 3 months'], [365, 'Last year']];

const TRENDS = [
  { title: 'New accounts', series: [{ key: 'freelancers', name: 'Freelancers' }, { key: 'associates', name: 'Companies' }] },
  { title: 'Hires', series: [{ key: 'hires', name: 'Hires' }] },
  { title: 'Messages', series: [{ key: 'messages', name: 'Messages' }] },
  { title: 'CV uploads', series: [{ key: 'cv_uploads', name: 'CVs' }] },
  { title: 'Visitors', series: [{ key: 'desktop_visits', name: 'Desktop' }, { key: 'mobile_visits', name: 'Mobile' }] },
];

const RATINGS = [['technical', 'Technical skills'], ['communication', 'Communication'], ['cultural_fit', 'Working together'], ['overall', 'Overall']];

// Single days are too noisy over a long period, so those are shown by week.
const byWeek = (daily) => {
  const weeks = [];
  // Counted back from today, so that the last week is a full one
  for (let end = daily.length; end > 0; end -= 7) {
    const [first, ...rest] = daily.slice(Math.max(0, end - 7), end);
    weeks.unshift(rest.reduce((week, day) => {
      Object.keys(day).forEach((key) => key !== 'date' && (week[key] += day[key]));
      return week;
    }, { ...first }));
  }
  return weeks;
};

const hasData = (rows, series) => rows.some((row) => series.some(({ key }) => row[key] > 0));

const NoData = () => <EmptyState icon="bar-chart" title="Nothing in this period" />;

const AnalyticsPanel = () => {
  const [days, setDays] = useState(90);
  const analytics = useApi('/admin/analytics', { params: { days }, placeholderData: (previous) => previous });

  return (
    <div className="ui-stack">
      <div className="ui-filter"><Field label="Period" options={PERIODS} value={days} onChange={(event) => setDays(Number(event.target.value))} /></div>
      <QueryView query={analytics} select={(data) => data.data}>
        {({ days: covered, daily, accounts, skills, interviews }) => {
          const isWeekly = covered > 30;
          const rows = isWeekly ? byWeek(daily) : daily;
          const ratings = RATINGS.filter(([key]) => interviews[key]).map(([key, name]) => ({ name, rating: interviews[key] }));
          return (
            <div className="ui-columns">
              {TRENDS.map(({ title, series }) => (
                <Card key={title} title={title} subtitle={isWeekly ? 'By week' : 'By day'}>
                  {hasData(daily, series) ? <TrendChart label={title} rows={rows} period={isWeekly ? 'Week from' : 'Day'} series={series} /> : <NoData />}
                </Card>
              ))}
              <Card title="Skills: offered and wanted" subtitle="Freelancers who have a skill, and requests that ask for it.">
                {skills.length > 0 ? <BarList label="Skills offered and wanted" rows={skills} nameKey="skill" nameLabel="Skill" series={[{ key: 'freelancers', name: 'Freelancers' }, { key: 'requests', name: 'Requests' }]} /> : <NoData />}
              </Card>
              <Card title="Interview ratings" subtitle={`${interviews.completed} of ${interviews.total} interviews finished. Would hire: ${interviews.hire}, maybe: ${interviews.maybe}, no: ${interviews.no_hire}.`}>
                {ratings.length > 0 ? <BarList label="Average interview ratings out of 5" rows={ratings} nameKey="name" nameLabel="Rating" max={5} series={[{ key: 'rating', name: 'Average out of 5' }]} /> : <NoData />}
              </Card>
              <Card title="Accounts by type">
                <BarList label="Accounts by type" rows={accounts.map(({ type, count }) => ({ name: { associate: 'Companies', ecs_employee: 'Staff' }[type] || `${humanize(type)}s`, count }))} nameKey="name" nameLabel="Type" series={[{ key: 'count', name: 'Accounts' }]} />
              </Card>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
};

export default AnalyticsPanel;
