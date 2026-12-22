import { humanize } from '../../lib/format';

const TONES = {
  good: ['active', 'approved', 'verified', 'available', 'accepted', 'hire', 'hired', 'interested', 'completed', 'signed'],
  info: ['scheduled', 'provided', 'reviewed', 'rescheduled'],
  warning: ['pending', 'in_progress', 'maybe', 'busy', 'on_hold', 'high', 'awaiting_signature'],
  bad: ['cancelled', 'rejected', 'declined', 'no_hire', 'not_interested', 'unavailable', 'inactive', 'failed', 'urgent'],
};

const toneOf = (status) =>
  Object.keys(TONES).find((tone) => TONES[tone].includes(String(status).toLowerCase())) || 'neutral';

const StatusBadge = ({ status, label }) => (
  <span className={`ui-badge ui-badge--${toneOf(status)}`}>{label || humanize(status)}</span>
);

export default StatusBadge;
