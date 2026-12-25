const unsafeHeader = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u;
const address = /^[a-z0-9!#$%&'*+/=?^_{}|~-]+(?:\.[a-z0-9!#$%&'*+/=?^_{}|~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function validEmail(value) {
  return typeof value === 'string' && value.length <= 254 && value.indexOf('@') <= 64 &&
    address.test(value) && !unsafeHeader.test(value);
}

export function validateContact(input) {
  const data = {};
  const errors = {};
  for (const field of ['name', 'email', 'subject', 'message']) {
    const raw = input[field] === undefined && field === 'subject' ? '' : input[field];
    data[field] = typeof raw === 'string' ? raw.trim() : '';
    if (typeof raw !== 'string' || (field !== 'message' && unsafeHeader.test(raw))) errors[field] = field;
  }
  if (data.name.length < 2 || data.name.length > 100) errors.name = 'name';
  if (!validEmail(data.email)) errors.email = 'email';
  if (data.subject.length > 150) errors.subject = 'subject';
  if (data.message.length < 10 || data.message.length > 3000 || data.message.includes('\0')) errors.message = 'message';
  return { data, errors };
}
