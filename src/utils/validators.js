const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCustomer(data) {
  const errors = {};
  if (!data.name?.trim()) errors.name = 'Full name is required';
  if (!data.email?.trim()) {
    errors.email = 'Email address is required';
  } else if (!EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Enter a valid email address';
  }
  if (!data.phone?.trim()) errors.phone = 'Phone number is required';
  if (!data.company?.trim()) errors.company = 'Company name is required';
  if (!data.location?.trim()) errors.location = 'Location is required';
  return errors;
}

export function validateLead(data) {
  const errors = {};
  if (!data.name?.trim()) errors.name = 'Lead name is required';
  if (!data.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Enter a valid email address';
  }
  if (!data.company?.trim()) errors.company = 'Company is required';
  if (data.dealValue === '' || Number(data.dealValue) < 0 || Number.isNaN(Number(data.dealValue))) {
    errors.dealValue = 'Enter a valid deal value';
  }
  return errors;
}

export function validateFollowUp(data) {
  const errors = {};
  if (!data.title?.trim()) errors.title = 'Follow-up title is required';
  if (!data.contactName?.trim()) errors.contactName = 'Customer or lead name is required';
  if (!data.dueDate) errors.dueDate = 'Due date is required';
  return errors;
}
