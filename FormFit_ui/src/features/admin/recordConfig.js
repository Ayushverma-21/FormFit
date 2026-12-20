const field = (name, label, type = 'text', options = {}) => ({ name, label, type, ...options });
const name = field('name', 'Name', 'text', { required: true, minLength: 2, maxLength: 120 });
const slug = field('slug', 'Slug', 'text', { required: true, minLength: 2, maxLength: 120, pattern: '[a-z0-9-]+' });
const description = field('description', 'Description', 'textarea', { maxLength: 2000 });
const active = field('is_active', 'Active', 'checkbox', { defaultValue: true });
const number = (name, label, options = {}) => field(name, label, 'number', options);
const reference = (name, label, source, immutable = false) => field(name, label, 'reference', { source, required: true, immutable });
export const recordConfigs = {
  categories: { title: 'Examination categories', singular: 'Category', list: 'listCategories', create: 'createCategory', update: 'updateCategory', remove: 'deleteCategory', search: true, fields: [name, slug, description, field('icon', 'Icon name', 'text', { maxLength: 64 }), active] },
  exams: { title: 'Examinations', singular: 'Exam', list: 'listExams', create: 'createExam', update: 'updateExam', remove: 'deleteExam', search: true, fields: [reference('category_id', 'Category', 'categories'), name, slug, field('organization', 'Organization', 'text', { required: true, minLength: 2, maxLength: 180 }), description, field('official_website', 'Official website', 'url', { maxLength: 500 }), active] },
  notifications: { title: 'Recruitment notifications', singular: 'Notification', list: 'listNotifications', create: 'createNotification', update: 'updateNotification', remove: 'deleteNotification', search: true, fields: [reference('examination_id', 'Examination', 'exams', true), field('recruitment_cycle', 'Recruitment cycle', 'text', { required: true, minLength: 2, maxLength: 120 }), field('notification_date', 'Notification date', 'date'), field('official_source_url', 'Official source URL', 'url', { required: true, maxLength: 500 }), active] },
  requirements: { title: 'Document requirements', singular: 'Requirement', list: 'listRequirements', create: 'createRequirement', update: 'updateRequirement', remove: 'deleteRequirement', fields: [
    reference('notification_id', 'Notification', 'notifications', true),
    field('document_type', 'Document type', 'select', { required: true, values: ['photograph', 'signature', 'thumb_impression', 'handwritten_declaration', 'certificate', 'other'] }),
    number('min_file_size_bytes', 'Minimum bytes', { min: 0, max: 104857600, defaultValue: 0, required: true }),
    number('max_file_size_bytes', 'Maximum bytes', { min: 1, max: 104857600, required: true }),
    ...['width', 'height'].flatMap(axis => [number(`min_${axis}`, `Minimum ${axis}`, { min: 0.0001, step: 'any' }), number(`max_${axis}`, `Maximum ${axis}`, { min: 0.0001, step: 'any' })]),
    field('dimension_unit', 'Dimension unit', 'select', { required: true, values: ['px', 'cm', 'inch'] }),
    number('dpi', 'DPI (only if specified)', { min: 72, max: 1200 }),
    field('allowed_formats', 'Allowed formats (comma separated)', 'formats', { required: true }),
    field('background_requirement', 'Background requirement', 'text', { maxLength: 255 }),
    field('upload_method', 'Upload method', 'select', { required: true, values: ['file_upload', 'live_camera', 'both'] }),
    field('instructions', 'Additional instructions', 'textarea', { maxLength: 4000 }), active,
  ] },
  tools: { title: 'Tool management', singular: 'Tool', list: 'listTools', create: 'createTool', update: 'updateTool', remove: 'deleteTool', search: true, fields: [name, slug, field('category', 'Category', 'select', { required: true, values: ['image', 'pdf', 'exam'] }), description, field('is_featured', 'Featured', 'checkbox'), active] },
  seo: { title: 'SEO metadata', singular: 'Seo', list: 'listSeo', create: 'createSeo', update: 'updateSeo', remove: 'deleteSeo', search: true, fields: [field('page_slug', 'Page slug', 'text', { required: true, maxLength: 160 }), field('meta_title', 'Meta title', 'text', { required: true, minLength: 5, maxLength: 160 }), field('meta_description', 'Meta description', 'textarea', { required: true, minLength: 10, maxLength: 500 }), field('canonical_url', 'Canonical URL', 'url', { maxLength: 500 }), field('og_title', 'Open Graph title', 'text', { maxLength: 160 }), field('og_description', 'Open Graph description', 'textarea', { maxLength: 500 })] },
  ads: { title: 'Advertisement slots', singular: 'Ad', list: 'listAds', create: 'createAd', update: 'updateAd', remove: 'deleteAd', fields: [field('slot_name', 'Slot name', 'text', { required: true, minLength: 2, maxLength: 120 }), field('page_location', 'Page location', 'text', { required: true, minLength: 2, maxLength: 120 }), field('provider_slot_id', 'Provider slot ID', 'text', { maxLength: 120 }), { ...active, defaultValue: false }] },
};

export function canManageRecords(role, resource) {
  return role === 'super_admin' || (role === 'editor' && ['categories', 'exams', 'notifications', 'requirements'].includes(resource));
}
export const canReviewRecords = role => ['super_admin', 'reviewer'].includes(role);
export function recordValues(config, record = {}) {
  return Object.fromEntries(config.fields.map(f => [f.name, f.type === 'formats' ? (record[f.name] || []).join(', ') : record[f.name] ?? f.defaultValue ?? (f.type === 'checkbox' ? false : '')]));
}
export function recordPayload(config, values, editing = false) {
  const payload = {};
  for (const f of config.fields) {
    if (editing && f.immutable) continue;
    const value = values[f.name];
    if (f.type === 'checkbox') payload[f.name] = Boolean(value);
    else if (f.type === 'formats') payload[f.name] = [...new Set(String(value).split(',').map(v => v.trim().toLowerCase()).filter(Boolean))];
    else if (f.type === 'number') payload[f.name] = value === '' || value == null ? null : Number(value);
    else payload[f.name] = String(value ?? '').trim() || (f.required ? '' : null);
  }
  return payload;
}
