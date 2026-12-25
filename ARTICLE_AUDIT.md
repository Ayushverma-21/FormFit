# Article experience audit

25 December 2026

Compared the [reference index](https://imagecompressia.vercel.app/articles) at 1366 and 390 pixels in Chromium and inspected its [first guide](https://imagecompressia.vercel.app/articles/compress-image-under-50kb-without-blur), including the page head and structured data. Findings about the reference detail layout are limited to that sample. A second desktop load allowed time for image requests. No reference assets or text were incorporated.

The FormFit baseline comes from ArticlesPage, BlogCard, articleDisplay, articlesContent, the grid styles, useDocumentHead and prerender scripts before editing.

| Area | Reference observation | FormFit baseline | Change |
| --- | --- | --- | --- |
| Cards | Strong outlines, badges, byline and a reading action | Linked surface with an arrow and clamped text | One keyboard stop, complete title, publisher and labelled action |
| Artwork | Technical scenes and measurement diagrams. Placeholder fills appeared during initial loading | Six 480 × 270 decorative SVGs with empty alt text | 24 original diagrams, 16:9 space reservation, bilingual alt and local preview images |
| Typography | Large headline, compact metadata and outlined topic row | Strong headings and a prominent search panel | Compact search, balanced heading, readable line length and spacing |
| Content | 24 results, procedure and FAQ in the sample | Six guides and one outdated claim about Office conversion | Retain and revise six, add 18 worked guides |
| Descriptions | Problem and outcome on cards | Excerpts were clipped | Complete bilingual summaries |
| Categories | All plus four topics | Four categories | All Articles plus six topics |
| Search | No search field visible on the inspected article index | Query matched the displayed language | Match words in either language and keep the query during switching |
| Pagination | Six at a time, range and four numbered pages | No page parameter | Six per page, numbered links, clear filters and return state |
| Attribution and dates | Named author and date | Update date only | Organizational byline, recorded dates and missing legacy dates disclosed |
| Reading time | Minutes visible, calculation unknown | Localized word count | Retained and tested the 200 words per minute estimate |
| Detail | Contents, FAQ, further reading and tool link | Headings and tool cards, no cover or contents | Featured diagram, contents, sources and breadcrumb trail |
| Internal links | Related reading and a relevant action | First three other guides | Rank by shared topic and tools |
| SEO | Canonical index, sample detail JPEG, Article, BreadcrumbList and FAQPage | Static text, shared image, no Article markup | Unique share previews and article and breadcrumb markup |
| Mobile | Wrapped topic controls in narrow layout | Two columns began at 480 px | Single through 767 px, two from 768 px and three from 1024 px |
| Themes | Theme control and light/dark configuration observed. Alternate contrast was not audited | Existing shared tokens | Reuse both palettes and preserve artwork colours |

See [content](CONTENT_AUDIT.md), [SEO](SEO_AUDIT.md) and [tests](TEST_REPORT.md).
