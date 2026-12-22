export const MAX_MEGABYTES = 4;

export const sizeProblem = (file) =>
  (file.size > MAX_MEGABYTES * 1024 * 1024 ? `The file must be smaller than ${MAX_MEGABYTES} MB.` : null);

export const pdfProblem = (file) => {
  if (file?.type !== 'application/pdf') return 'Please choose a PDF file.';
  return sizeProblem(file);
};

export const toFormData = (values) => {
  const data = new FormData();
  Object.entries(values).forEach(([name, value]) => {
    if (value !== null && value !== undefined) data.append(name, value);
  });
  return data;
};
