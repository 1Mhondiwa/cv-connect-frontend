const MAX_SIZE = 10 * 1024 * 1024;

export const pdfProblem = (file) => {
  if (!file) return 'Please choose a PDF file.';
  if (file.type !== 'application/pdf') return 'Please choose a PDF file.';
  if (file.size > MAX_SIZE) return 'The file must be smaller than 10 MB.';
  return null;
};

export const toFormData = (values) => {
  const data = new FormData();
  Object.entries(values).forEach(([name, value]) => {
    if (value !== null && value !== undefined) data.append(name, value);
  });
  return data;
};
