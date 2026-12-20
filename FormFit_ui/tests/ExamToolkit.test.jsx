import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../src/store';
import ExamToolkitPage from '../src/pages/exam-tools/ExamToolkitPage';

const mocks = vi.hoisted(() => ({
  getExamCategories: vi.fn(), getExams: vi.fn(), getExamNotifications: vi.fn(),
  getNotificationRequirements: vi.fn(), compress: vi.fn(), load: vi.fn(),
}));
vi.mock('../src/services/api', () => ({ publicApi: mocks }));
vi.mock('../src/hooks/useTrackToolUsage', () => ({ default: () => () => {} }));
vi.mock('../src/components/tools/ToolPageLayout', () => ({ default: ({ children }) => <main>{children}</main> }));
vi.mock('../src/components/common/FileDropzone', () => ({ default: ({ onFilesSelected }) => <button onClick={() => onFilesSelected(new File(['fixture'], 'photo.png'))}>Load fixture</button> }));
vi.mock('../src/utils/compressionUtils', () => ({ compressToTargetRange: mocks.compress }));
vi.mock('../src/utils/imageUtils', async importOriginal => ({ ...await importOriginal(), loadImageFromFile: mocks.load }));

const notification = id => ({ id, recruitment_cycle: `Cycle ${id}`, official_source_url: 'https://example.test/notice' });
const requirement = { id: 'photo', document_type: 'photograph', dimension_unit: 'px', min_width: 200, max_width: 200, min_height: 300, max_height: 300, allowed_formats: ['png'], max_file_size_bytes: 20000 };
const mount = () => render(<Provider store={store}><MemoryRouter><ExamToolkitPage /></MemoryRouter></Provider>);
const selectExam = async slug => {
  await screen.findByRole('option', { name: 'Exam A' });
  fireEvent.change(screen.getByLabelText('Examination'), { target: { value: slug } });
};
beforeEach(() => {
  vi.clearAllMocks();
  mocks.getExamCategories.mockResolvedValue({ data: { items: [] } });
  mocks.getExams.mockResolvedValue({ data: { items: [{ id: 'a', slug: 'a', name: 'Exam A' }, { id: 'b', slug: 'b', name: 'Exam B' }] } });
  mocks.getExamNotifications.mockImplementation(slug => Promise.resolve({ data: { data: [notification(slug)] } }));
  mocks.getNotificationRequirements.mockResolvedValue({ data: { data: [requirement] } });
  mocks.load.mockResolvedValue({ width: 800, height: 600, name: 'photo.png', sizeBytes: 1000, img: {}, url: 'blob:fixture' });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('keeps the latest exam when an earlier notification request finishes late', async () => {
  let resolveFirst;
  mocks.getExamNotifications.mockImplementation(slug => slug === 'a'
    ? new Promise(resolve => { resolveFirst = resolve; })
    : Promise.resolve({ data: { data: [notification('b')] } }));
  mount();
  await selectExam('a');
  await waitFor(() => expect(resolveFirst).toBeTypeOf('function'));
  await selectExam('b');
  await screen.findByRole('option', { name: 'Cycle b' });
  await act(async () => resolveFirst({ data: { data: [notification('a')] } }));
  expect(screen.getByLabelText('Notification cycle')).toHaveValue('b');
  expect(screen.queryByRole('option', { name: 'Cycle a' })).not.toBeInTheDocument();
});

it('does not restore requirements from a previously selected cycle', async () => {
  let resolveFirst;
  mocks.getExamNotifications.mockResolvedValue({ data: { data: [notification('first'), notification('second')] } });
  mocks.getNotificationRequirements.mockImplementation(id => id === 'first'
    ? new Promise(resolve => { resolveFirst = resolve; })
    : Promise.resolve({ data: { data: [{ ...requirement, id: 'signature', document_type: 'signature' }] } }));
  mount();
  await selectExam('a');
  await waitFor(() => expect(resolveFirst).toBeTypeOf('function'));
  fireEvent.change(screen.getByLabelText('Notification cycle'), { target: { value: 'second' } });
  await screen.findByRole('option', { name: 'SIGNATURE' });
  await act(async () => resolveFirst({ data: { data: [requirement] } }));
  expect(screen.getByLabelText('Document type')).toHaveValue('signature');
  expect(screen.queryByRole('option', { name: 'PHOTOGRAPH' })).not.toBeInTheDocument();
});

it('shows the crop-required error without encoding or offering a download', async () => {
  mount();
  await selectExam('a');
  fireEvent.click(await screen.findByRole('button', { name: 'Load fixture' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Resize & Validate for Exam' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Crop the image');
  expect(mocks.compress).not.toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: /Download/ })).not.toBeInTheDocument();
  expect(screen.getByText('Width: 200 px')).toBeInTheDocument();
  expect(screen.getByText('Height: 300 px')).toBeInTheDocument();
});
