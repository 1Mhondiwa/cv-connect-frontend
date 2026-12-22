import { formatRate, fullName } from '../../lib/format';

const MARGIN = 20;
const WIDTH = 170;
const BOTTOM = 277;

const listOf = (value) => (Array.isArray(value) ? value : []);
const join = (parts, separator) => parts.filter(Boolean).join(separator);

// Writes a profile as a one-column PDF with real text, so that people can
// select it and hiring systems can read it.
export const createCv = async (profile) => {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF();
  const { work_experience: jobs, education } = profile.cv?.parsed_data || {};
  let y = MARGIN;

  const write = (text, { size = 10.5, bold = false, color = '#374151', gap = 2 } = {}) => {
    if (!text) return;
    pdf.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size).setTextColor(color);
    const height = size * 0.5;
    pdf.splitTextToSize(String(text), WIDTH).forEach((line) => {
      if (y + height > BOTTOM) {
        pdf.addPage();
        y = MARGIN;
      }
      y += height;
      pdf.text(line, MARGIN, y);
    });
    y += gap;
  };
  const heading = (text) => {
    y += 5;
    write(text, { size: 13, bold: true, color: '#c2480a', gap: 3 });
  };

  write(fullName(profile), { size: 22, bold: true, color: '#111827', gap: 1 });
  write(profile.headline, { size: 13, gap: 3 });
  write(join([profile.email, profile.phone, profile.address], '  |  '));
  write(join([profile.linkedin_url, profile.github_url], '  |  '));
  if (profile.summary) {
    heading('Summary');
    write(profile.summary);
  }
  if (listOf(profile.skills).length > 0) {
    heading('Skills');
    write(profile.skills.map((skill) => skill.skill_name).join(', '));
  }
  if (listOf(jobs).length > 0) {
    heading('Work Experience');
    jobs.forEach((job) => {
      write(join([job.title, job.company], ', '), { bold: true, color: '#111827', gap: 0.5 });
      write(join([job.start_date, job.end_date || 'Present'], ' - '), { size: 9.5, gap: 1 });
      write(job.description, { gap: 4 });
    });
  }
  if (listOf(education).length > 0) {
    heading('Education');
    education.forEach((item) => {
      write(join([item.degree, item.field], ', '), { bold: true, color: '#111827', gap: 0.5 });
      write(join([item.institution, item.year], ', '), { gap: 4 });
    });
  }
  if (profile.hourly_rate) {
    heading('Rate');
    write(formatRate(profile.hourly_rate));
  }
  return pdf;
};
