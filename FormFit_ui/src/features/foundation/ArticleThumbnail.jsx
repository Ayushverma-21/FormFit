export default function ArticleThumbnail({ article, lang, featured = false }) {
  return <div className="aspect-video shrink-0 overflow-hidden">
    <img className="ff-cover h-full w-full object-contain" src={`/guides/${article.slug}.svg`}
      width="960" height="540" alt={article.alt[lang]} loading={featured ? 'eager' : 'lazy'} decoding="async" />
  </div>;
}
