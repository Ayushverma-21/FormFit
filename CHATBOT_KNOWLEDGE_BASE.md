# Knowledge sources and retrieval

## Generation

Run `npm run knowledge` inside FormFit_ui. The predev, pretest, pretest:coverage and prebuild hooks use `scripts/buildKnowledgeBase.js`. It writes a disposable public JSON index in `shared/chatbot/knowledge.json`. Only public content belongs in this index. The browser lazy-loads it with the panel.

| Source | Indexed material |
| --- | --- |
| src/utils/seoPages.js | Canonical public paths and localized metadata |
| src/features/foundation/catalog.js and translations.js | Tool availability, names, inputs, size presets, keywords and descriptions |
| src/features/foundation/content | FAQ records, article sections and bullets, support and About copy |
| src/pages/legal/content.js | Policy text in English and Hindi |
| src/data/examCategories.js and examPresets.json | Published exam categories, official sites and cycle-specific notices |
| src/utils/imageSafety.js, pdfUtils.js, docxUtils.js | Numeric processing limits extracted from exported constants |

The audit found 115 public routes, 55 available tool entries including size shortcuts, 14 unavailable tool entries, 24 guides and six exam categories. The generated index includes 142 article and policy passages. Four FAQ records with outdated capability summaries are excluded. The actual tool registry and targeted operating guidance take precedence. The separate exam directory has no published notifications. The banking category includes one dated IBPS PO/MT XV 2025 reference. Never extrapolate it to another year.

## Retrieval and maintenance

The client and server use the same JavaScript retrieval modules. English, Hindi and Roman-script Hindi questions are normalized for formats, units and common terminology. High-confidence support intents handle privacy, examinations, conversion direction and troubleshooting. Lexical search scores title and keyword matches above body matches, weights uncommon terms more highly and boosts the current page. Follow-ups use the current tool or prior user topic. The catalog supplies descriptions and formats. The actions in tools.js add more detailed steps where needed.

For optional generation the server selects a supported tool and up to two relevant non-exam article passages. Official exam questions always use deterministic records. Exact source paths and official URLs come from the index. The model can only choose known evidence indices. Unknown questions return a support link.

Add a working tool to its router, registry and translations as usual. Add articles through the existing catalog. Then regenerate the index and run the benchmark. Tests check all registry display names and article titles. New capabilities with specialized workflows may need a targeted action or alias. Content is a build-time snapshot and does not track changing exam notices live. Review official dates and source links when updating presets.

## Limitations

Lexical matching is sensitive to wording and compound questions. Hinglish detection uses common Romanized Hindi words and simple mixed-language phrasing. Some specialized descriptions use English terminology. English and Hindi website help are the source of truth for the index. The assistant cannot inspect files, guarantee output quality, guarantee portal acceptance, or establish real-time availability of the mailbox.
