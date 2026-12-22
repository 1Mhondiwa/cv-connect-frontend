import { Card, Details, Modal, Rating, StatusBadge } from '../../components/ui';
import { formatDateTime, humanize } from '../../lib/format';

const FeedbackSummary = ({ feedback }) => (
  <Card title={feedback.evaluator_type === 'associate' ? 'From the company' : 'From the freelancer'} actions={<Rating value={feedback.overall_rating} label="Overall" />}>
    <Details items={[['Went well', feedback.strengths], ['Could be better', feedback.areas_for_improvement], ['Comments', feedback.detailed_feedback]]} />
  </Card>
);

const InterviewDetails = ({ interview, onClose, actions }) => (
  <Modal title={interview.request_title} onClose={onClose} footer={actions}>
    <div className="ui-stack">
      <Details
        items={[
          ['Status', <StatusBadge key="status" status={interview.status} />],
          ['When', formatDateTime(interview.scheduled_date)],
          ['Type', humanize(interview.interview_type)],
          ['Length', `${interview.duration_minutes} minutes`],
          ['Where', interview.location],
          ['Prepare', interview.interview_notes],
          ['Project', interview.request_description],
        ]}
      />
      {interview.feedback?.map((item) => <FeedbackSummary key={item.evaluator_type} feedback={item} />)}
    </div>
  </Modal>
);

export default InterviewDetails;
