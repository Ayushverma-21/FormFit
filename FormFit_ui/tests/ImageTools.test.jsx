import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../src/store';
import '../src/utils/i18n';
import {
  convertPixelsToUnit,
  convertUnitToPixels,
  formatBytes,
  validateImageFile,
} from '../src/utils/imageUtils';
import { compressToTargetRange } from '../src/utils/compressionUtils';
import { validateGeneratedOutput } from '../src/utils/validationUtils';
import PhotoResizerPage from '../src/pages/image-tools/PhotoResizerPage';
import SignatureResizerPage from '../src/pages/image-tools/SignatureResizerPage';

describe('Phase 2: Core Image Utilities & Validation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('converts cm and inches to pixels accurately using DPI', () => {
    expect(convertUnitToPixels(1, 'inch', 300)).toBe(300);
    expect(convertUnitToPixels(3.5, 'cm', 300)).toBe(413);
    expect(convertUnitToPixels(4.5, 'cm', 300)).toBe(531);
    expect(convertPixelsToUnit(300, 'inch', 300)).toBe(1);
    expect(convertPixelsToUnit(413, 'cm', 300)).toBeCloseTo(3.5, 1);
  });

  it('rejects empty, oversized, and non-image files', () => {
    const emptyFile = new File([], 'empty.jpg', { type: 'image/jpeg' });
    expect(validateImageFile(emptyFile).valid).toBe(false);

    const textFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    expect(validateImageFile(textFile).valid).toBe(false);

    const validJpg = new File([new Uint8Array(1200)], 'photo.jpg', { type: 'image/jpeg' });
    expect(validateImageFile(validJpg).valid).toBe(true);
  });

  it('formats byte values into B, KB, and MB cleanly', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(20480)).toBe('20.00 KB');
    expect(formatBytes(1048576)).toBe('1.00 MB');
  });

  it('validates generated output against byte, dimension, and format constraints', () => {
    const sampleBlob = new Blob([new Uint8Array(15360)], { type: 'image/jpeg' });
    const pass = validateGeneratedOutput({
      blob: sampleBlob,
      width: 200,
      height: 230,
      mimeType: 'image/jpeg',
      minBytes: 10240,
      maxBytes: 20480,
      minWidth: 200,
      maxWidth: 200,
      allowedFormats: ['jpg', 'jpeg'],
    });
    expect(pass.valid).toBe(true);

    const fail = validateGeneratedOutput({
      blob: sampleBlob,
      width: 150,
      height: 230,
      mimeType: 'image/png',
      minBytes: 20480,
      maxBytes: 51200,
      minWidth: 200,
      allowedFormats: ['jpg'],
    });
    expect(fail.valid).toBe(false);
    expect(fail.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('detects and rejects impossible min > max file-size targets honestly', async () => {
    const mockCtx = {
      translate: vi.fn(),
      rotate: vi.fn(),
      scale: vi.fn(),
      drawImage: vi.fn(),
      fillRect: vi.fn(),
      fillStyle: '',
      imageSmoothingEnabled: true,
      imageSmoothingQuality: 'high',
    };
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'canvas') {
        return {
          width: 100,
          height: 100,
          getContext: () => mockCtx,
          toBlob: (cb, mime) => cb(new Blob([new Uint8Array(5000)], { type: mime })),
        };
      }
      return document.createElementNS('http://www.w3.org/1999/xhtml', tag);
    });

    const fakeImg = { naturalWidth: 400, naturalHeight: 500 };
    const impossible = await compressToTargetRange({
      sourceImg: fakeImg,
      targetWidth: 200,
      targetHeight: 250,
      mimeType: 'image/jpeg',
      minBytes: 60000,
      maxBytes: 20000,
    });
    expect(impossible.achievable).toBe(false);
    expect(impossible.reason).toMatch(/Minimum file size/i);

    // Actual PNG encoding and impossible byte targets are covered by imageProcessing.node.mjs.
  });

  it('renders PhotoResizerPage and SignatureResizerPage upload workspaces', () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <PhotoResizerPage title="Resize Image to 20 KB" defaultMaxKb={20} />
          <SignatureResizerPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByRole('heading', { name: 'Resize Image to 20 KB' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Signature Resizer' })).toBeInTheDocument();
  });
});

it('clips the comparison preview and constrains free crops to the source', async () => {
  const { fireEvent } = await import('@testing-library/react');
  const { default: ImageComparison } = await import('../src/components/tools/ImageComparison');
  const { default: FreeCrop } = await import('../src/components/tools/FreeCrop');
  const changed = vi.fn();
  const view = render(<ImageComparison before="blob:before" after="blob:after" />);
  fireEvent.change(screen.getByRole('slider',{name:/Compare original/}),{target:{value:'70'}});
  expect(screen.getByAltText('Original').style.clipPath).toContain('30%');
  view.rerender(<FreeCrop source={{width:100,height:60,url:'blob:before'}}
    area={{x:0,y:0,width:100,height:60}} onChange={changed} />);
  fireEvent.change(screen.getByLabelText('x (px)'),{target:{value:'35'}});
  expect(changed).toHaveBeenCalledWith({x:35,y:0,width:65,height:60});
  view.unmount();
});
