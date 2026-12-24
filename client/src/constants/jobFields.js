// Shared across the posting form, job detail page, and search filters — one source of
// truth for the international-hiring field options, so labels can't drift between them.
export const CURRENCIES = ['INR','SAR','AED','QAR','OMR','BHD','KWD','USD'];

export const WORK_AUTH_OPTIONS = [
  { value:'',                    label:'Not specified' },
  { value:'transfer_available',  label:'Transfer available (candidate can move from current sponsor)' },
  { value:'hire_from_abroad',    label:'Open to hiring from abroad' },
  { value:'local_only',          label:'Local candidates only' },
  { value:'not_applicable',      label:'Not applicable' },
];

export const NATIONALITY_OPEN_OPTIONS = [
  { value:'',                    label:'Not specified' },
  { value:'yes',                 label:'Yes' },
  { value:'no',                  label:'No' },
  { value:'check_with_employer', label:'Check with employer' },
];

const labelLookup = (options) => (value) => options.find(o => o.value === value)?.label || null;
export const workAuthLabel       = labelLookup(WORK_AUTH_OPTIONS);
export const nationalityOpenLabel = labelLookup(NATIONALITY_OPEN_OPTIONS);

// Scam/safety report reasons — shared by the "Report this job" form, the Safety page, and
// the admin review queue.
export const REPORT_REASONS = [
  { value:'payment_request',    label:'Asked for payment' },
  { value:'fake_company',       label:'Company looks fake' },
  { value:'misleading_listing', label:'Misleading listing' },
  { value:'discrimination',     label:'Discriminatory requirement' },
  { value:'other',              label:'Other' },
];
export const REPORT_REASON_LABELS = Object.fromEntries(REPORT_REASONS.map(r => [r.value, r.label]));
