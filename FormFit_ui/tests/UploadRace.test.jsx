import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import store from '../src/store';
import '../src/utils/i18n';
import BulkCompressorPage from '../src/pages/image-tools/BulkCompressorPage';
import ExamPhotoSignaturePage from '../src/pages/image-tools/ExamPhotoSignaturePage';
import FormatConverterPage from '../src/pages/image-tools/FormatConverterPage';

const io = vi.hoisted(() => ({ load: vi.fn(), process: vi.fn(), download: vi.fn() }));
vi.mock('../src/utils/imageUtils', async original => ({ ...await original(), loadImageFromFile: io.load, downloadBlob:io.download }));
vi.mock('../src/utils/compressionUtils', () => ({compressToTargetRange:io.process}));
vi.mock('../src/hooks/useTrackToolUsage', () => ({default:()=>()=>{}}));
vi.mock('../src/components/tools/ToolPageLayout', () => ({default:({children})=><main>{children}</main>}));

const file = name => new File(['placeholder'],name,{type:'image/png'});
function mount(page = <ExamPhotoSignaturePage/>) {
  render(<Provider store={store}>{page}</Provider>);
  return [...document.querySelectorAll('input[type=file]')];
}
function choose(input,name) {
  fireEvent.change(input,{target:{files:[file(name)]}});
}
beforeEach(()=>{
  vi.clearAllMocks();
  io.load.mockImplementation(async f=>({width:80,height:40,img:{},url:'blob:'+f.name,name:f.name,mimeType:f.type}));
});
afterEach(cleanup);

it('routes clipboard images only to the focused exam upload', async()=>{
  mount();
  const photo = screen.getByRole('button',{name:/upload applicant photo/i});
  photo.focus();
  fireEvent.paste(photo,{clipboardData:{files:[file('portrait.png')]}});
  await waitFor(()=>expect(io.load).toHaveBeenCalledTimes(1));
  expect(screen.getByRole('button',{name:/upload signature/i})).toBeInTheDocument();
});
it('keeps both simultaneous inputs',async()=>{
  const [photo,sign]=mount();
  choose(photo,'portrait.png');
  choose(sign,'ink.png');
  await waitFor(()=>expect(document.querySelectorAll('input[type=file]')).toHaveLength(0));
});
it('discards an in-flight result after settings change or reset',async()=>{
  const pending=Promise.withResolvers();
  io.process.mockReturnValueOnce(pending.promise);
  const [photo]=mount();
  choose(photo,'portrait.png');
  await waitFor(()=>expect(document.querySelectorAll('input[type=file]')).toHaveLength(1));
  fireEvent.click(screen.getByRole('button',{name:/process photo/i}));
  fireEvent.change(screen.getByLabelText('Applicant Photo width'),{target:{value:'222'}});
  await act(async()=>pending.resolve({achievable:true,blob:new Blob(['x']),width:500,height:500}));
  expect(screen.queryByText('Photo verified')).toBeNull();
});
it('refuses a PNG dropped onto a JPEG-only converter',async()=>{
  const [input]=mount(<FormatConverterPage accept="image/jpeg,image/jpg" targetMime="image/png" />);
  fireEvent.drop(input.parentElement,{dataTransfer:{files:[file('wrong.png')]}});
  await waitFor(()=>expect(store.getState().ui.toasts.at(-1)?.message).toMatch(/input format/));
  expect(document.querySelector('input[type=file]')).not.toBeNull();
});

it('uses encoded extension and invalidates previous batch downloads on settings changes',async()=>{
  const [input]=mount(<BulkCompressorPage/>);
  choose(input,'sample.png');
  const blob=new Blob(['fixture'],{type:'image/jpeg'});
  io.process.mockResolvedValueOnce({achievable:true,blob,mimeType:blob.type});
  fireEvent.click(screen.getByRole('button',{name:'Compress batch'}));
  fireEvent.click(await screen.findByRole('button',{name:'Download'}));
  expect(io.download).toHaveBeenCalledWith(blob,'sample.jpg');
  fireEvent.change(screen.getByLabelText('Output format'),{target:{value:'image/webp'}});
  expect(screen.queryByRole('button',{name:'Download'})).toBeNull();
  expect(screen.getByText('Queued')).toBeInTheDocument();
});

it('withholds a batch download when the encoder returns more than the ceiling',async()=>{
  const [input]=mount(<BulkCompressorPage/>);
  choose(input,'sample.png');
  fireEvent.change(screen.getByLabelText('Target KB cap'),{target:{value:'1'}});
  io.process.mockResolvedValueOnce({achievable:true,blob:new Blob([new Uint8Array(1001)],{type:'image/jpeg'})});
  fireEvent.click(screen.getByRole('button',{name:'Compress batch'}));
  expect(await screen.findByRole('alert')).toHaveTextContent(/format or size/);
  expect(screen.queryByRole('button',{name:'Download'})).toBeNull();
  expect(screen.getByRole('button',{name:/Download all as ZIP/})).toBeDisabled();
});

it('cancels a running batch without publishing late results',async()=>{
  const pending=Promise.withResolvers();
  io.process.mockReturnValueOnce(pending.promise);
  const [input]=mount(<BulkCompressorPage/>);
  choose(input,'sample.png');
  fireEvent.click(screen.getByRole('button',{name:'Compress batch'}));
  await waitFor(()=>expect(io.process).toHaveBeenCalled());
  fireEvent.click(screen.getByRole('button',{name:'Cancel'}));
  await act(async()=>pending.resolve({achievable:true,blob:new Blob(['ok'],{type:'image/jpeg'})}));
  expect(screen.queryByRole('button',{name:'Download'})).toBeNull();
});
