import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import store from '../src/store';
import PhotoResizerPage from '../src/pages/image-tools/PhotoResizerPage';

const mocks = vi.hoisted(() => ({ load: vi.fn(), compress: vi.fn() }));
vi.mock('../src/utils/imageUtils', async original => ({ ...await original(), loadImageFromFile: mocks.load }));
vi.mock('../src/utils/compressionUtils', () => ({ compressToTargetRange: mocks.compress }));
vi.mock('../src/hooks/useTrackToolUsage', () => ({ default: () => () => {} }));
vi.mock('../src/components/tools/ToolPageLayout', () => ({ default: ({ children }) => <main>{children}</main> }));
vi.mock('../src/components/common/FileDropzone', () => ({ default: ({ onFilesSelected }) => <button onClick={() => onFilesSelected(new File(['fixture'], 'photo.png'))}>Load fixture</button> }));
vi.mock('../src/components/tools/ImageCropModal', () => ({ default: ({ onApply }) => <button onClick={() => onApply({ x: 0, y: 0, width: 160, height: 120 })}>Apply fixture crop</button> }));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.load.mockResolvedValue({ width: 320, height: 240, img: {}, name: 'photo.png', sizeBytes: 1000, url: 'blob:fixture' });
  mocks.compress.mockResolvedValue({ achievable: false, reason: 'Fixture target cannot fit' });
});
afterEach(cleanup);
async function mount() {
  render(<Provider store={store}><PhotoResizerPage /></Provider>);
  fireEvent.click(screen.getByRole('button', { name: 'Load fixture' }));
  await screen.findByLabelText('Width');
}
it('uses rotated crop dimensions when encoding', async () => {
  await mount();
  fireEvent.click(screen.getByRole('button', { name: /Rotate 90/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Crop' }));
  fireEvent.click(screen.getByRole('button', { name: 'Apply fixture crop' }));
  expect(screen.getByLabelText('Width')).toHaveValue(120);
  expect(screen.getByLabelText('Height')).toHaveValue(160);
  fireEvent.click(screen.getByRole('button', { name: 'Process & Validate' }));
  expect(mocks.compress).toHaveBeenCalledWith(expect.objectContaining({ targetWidth: 120, targetHeight: 160, rotation: 90 }));
  await screen.findByText('Fixture target cannot fit');
});
it('reconciles mismatched dimensions when aspect lock is re-enabled', async () => {
  await mount();
  fireEvent.click(screen.getByRole('button', { name: 'Aspect Locked' }));
  fireEvent.change(screen.getByLabelText('Width'), { target: { value: '200' } });
  fireEvent.change(screen.getByLabelText('Height'), { target: { value: '200' } });
  fireEvent.click(screen.getByRole('button', { name: 'Aspect Unlocked' }));
  expect(screen.getByLabelText('Width')).toHaveValue(200);
  expect(screen.getByLabelText('Height')).toHaveValue(150);
});

it('applies a percentage of the rotated crop in pixels', async () => {
  await mount();
  fireEvent.click(screen.getByRole('button', { name: /Rotate 90/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Crop' }));
  fireEvent.click(screen.getByRole('button', { name: 'Apply fixture crop' }));
  fireEvent.change(screen.getByLabelText(/Scale original/),{target:{value:'50'}});
  fireEvent.click(screen.getByRole('button',{name:'Apply %'}));
  expect(screen.getByLabelText('Width')).toHaveValue(60);
  expect(screen.getByLabelText('Height')).toHaveValue(80);
});
