import { separate, requireSeparation } from './backgroundMask.js';

self.onmessage = async ({data}) => {
  const {pixels, width, height, portrait} = data;
  try {
    let method = portrait ? null : separate(pixels, width, height);
    if (!method && portrait) {
      self.postMessage({stage:'model'});
      const { portraitMatte } = await import('./portraitMatte.js');
      await portraitMatte(pixels,width,height,()=>self.postMessage({stage:'inference'}),mb=>self.postMessage({stage:'MODNet · '+mb+' MiB'}));
      method = 'portrait';
    }
    requireSeparation(method);
    self.postMessage({pixels,method},[pixels.buffer]);
  } catch (error) {
    self.postMessage({error:error.message});
  }
};
