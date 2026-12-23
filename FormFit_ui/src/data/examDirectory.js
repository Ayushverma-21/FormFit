import directory from './exams.json';

const items = (rows, limit) => ({ data: { items: rows.slice(0, limit) } });
const published = directory.notifications.filter(row =>
  row.verification_status === 'verified' && row.publication_status === 'published' &&
  row.last_verified_at && /^https:\/\//.test(row.official_source_url)
);

export const examDirectory = {
  async getExamCategories({ page_size }) {
    return items(directory.categories, page_size);
  },
  async getExams({ category, page_size }) {
    return items(directory.exams.filter(row => !category || row.category === category), page_size);
  },
  async getExamNotifications(slug) {
    return { data: { data: published.filter(row => row.exam === slug) } };
  },
  async getNotificationRequirements(id) {
    return { data: { data: published.find(row => row.id === id)?.requirements || [] } };
  },
};
