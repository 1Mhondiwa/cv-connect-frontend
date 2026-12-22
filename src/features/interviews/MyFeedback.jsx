import { Card, Details, EmptyState, QueryView, Rating, StatCard, StatGrid, StatusBadge } from '../../components/ui';
import { formatDate } from '../../lib/format';
import { useApi } from '../../lib/queries';

const RATINGS = [['Technical skills', 'technical_skills_rating'], ['Communication', 'communication_rating'], ['Working together', 'cultural_fit_rating'], ['Overall', 'overall_rating']];

// What companies said about a freelancer's interviews
const MyFeedback = () => {
  const feedback = useApi('/interview/my-feedback');
  return (
    <QueryView query={feedback} select={(data) => data.data}>
      {({ interviews, summary }) => (
        <div className="ui-stack">
          <StatGrid>
            <StatCard icon="calendar-check" label="Interviews" value={summary.totalInterviews} />
            <StatCard icon="star" label="Average rating" value={summary.averageRating || '–'} />
            <StatCard icon="hand-thumbs-up" label="Would hire" value={summary.hireRecommendations} />
          </StatGrid>
          <Card title="Feedback">
            {interviews.length === 0 ? (
              <EmptyState icon="chat-square-text" title="No feedback yet">It appears here after your first finished interview.</EmptyState>
            ) : (
              <div className="ui-grid">
                {interviews.map((item) => (
                  <article key={item.interview_id} className="ui-item">
                    <div className="ui-item__top">
                      <div><h3 className="ui-item__title">{item.request_title}</h3><p className="ui-item__text">{item.company_name} · {formatDate(item.scheduled_date)}</p></div>
                      {item.feedback_id && <StatusBadge status={item.recommendation} label={{ hire: 'Would hire', maybe: 'Maybe', no_hire: 'Not this time' }[item.recommendation]} />}
                    </div>
                    {item.feedback_id ? (
                      <Details
                        items={[
                          ...RATINGS.map(([label, key]) => [label, item[key] && <Rating key={key} value={item[key]} label={label} />]),
                          ['Went well', item.strengths], ['Could be better', item.areas_for_improvement], ['Comments', item.detailed_feedback],
                        ]}
                      />
                    ) : <p className="ui-item__text">The company has not sent feedback yet.</p>}
                  </article>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </QueryView>
  );
};

export default MyFeedback;
