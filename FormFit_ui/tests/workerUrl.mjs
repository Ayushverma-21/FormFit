// Match Vite's ?url import with the installed PDF.js worker URL in Node.
export async function resolve(specifier, context, next) {
  if (specifier === 'pdfjs-dist/build/pdf.worker.min.mjs?url') {
    const worker = await next(specifier.slice(0,-4), context);
    return {shortCircuit:true, url:'data:text/javascript,' + encodeURIComponent('export default ' + JSON.stringify(worker.url))};
  }
  return next(specifier,context);
}
