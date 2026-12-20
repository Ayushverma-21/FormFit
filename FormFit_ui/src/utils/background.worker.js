import { separate, requireSeparation } from './backgroundMask.js';

self.onmessage = async ({data}) => {
  const {pixels, width, height, portrait} = data;
  try {
    let method = separate(pixels, width, height);
    if (!method && portrait) {
      self.postMessage({stage:'model'});
      const { portraitMatte } = await import('./portraitMatte.js');
      await portraitMatte(pixels,width,height,()=>self.postMessage({stage:'inference'}));
      method = 'portrait';
    }
    requireSeparation(method);
    self.postMessage({pixels,method},[pixels.buffer]);
  } catch (error) {
    self.postMessage({error:error.message});
  }
};
