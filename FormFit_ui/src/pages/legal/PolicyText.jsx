// Markdown subset. No HTML, links, embeds or executable attributes.
export default function PolicyText({ text }) {
  return <div className="space-y-4 break-words leading-7 text-slate-700 dark:text-ff-heading">
    {text.split(/\r?\n/).filter(line => line.trim()).map((line, index) =>
      line.startsWith('## ')
        ? <h2 key={index} className="pt-3 text-xl font-bold">{line.slice(3)}</h2>
        : <p key={index}>{line}</p>
    )}
  </div>;
}
