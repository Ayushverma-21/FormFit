# Migration findings

|Observation|Resolution or remaining constraint|
|---|---|
|Opening the site retried /api/v1/compliance and reported ECONNREFUSED|Removed remote settings, polling, health indicator, clients and proxies. Network tests reject backend calls.|
|A test clicked buttons only and missed five format download links|Exercise both native download links and buttons. Check the actual bytes, preview URL and suggested filename.|
|Exam batch could start before both fixtures had decoded|The test waits for both configuration panels. Single-file processing remains supported.|
|WebKit failed to return keyboard focus after Escape|Explicitly focus the preference opener before showing the dialog. WebKit retest passed.|
|Two WebKit converter uploads intermittently returned to the empty dropzone|The initial settings effect could invalidate an early file load. Cancel only on real setting changes. The converter retest passed.|
|Nginx served PDF.js module workers as application/octet-stream|Added an explicit JavaScript media type for .mjs and a CI header check.|
|A 100 KB shortcut heading exceeded the five-second test wait under heavy concurrent load|The complete serial Vitest run passed. Do not interpret this as a production speed measurement.|
|HEIC decode needs workers|Real HEIC-to-JPEG downloads were checked in three engines. Keep the licensing review open.|
|The Vite entry exceeds 500 kB before compression|The main entry includes shared content, translation and animation code. Tool chunks remain separate. Profile shared dependencies before changing navigation or loading policy.|

## Footer language selector · fixed 23 December 2026

The footer select was transparent and inherited the footer heading color. In dark mode that was light text. The native popup and its highlight were browser or OS surfaces without explicit option colors. The root already applied the dark class and color scheme correctly. The navbar also used a native language select.

LanguageSelector.jsx now renders the same select-only combobox in the footer, desktop navbar and mobile drawer. A fixed listbox outside clipping containers measures available viewport space, and the trigger retains keyboard focus. Only the active option and popup visibility are transient. The selected value comes from i18next and changes go through the existing Redux and i18next actions.

The remaining image, PDF, exam, theme and tool configuration selects retain native semantics. Shared option colors and color-scheme improve contrast. A platform-native picker may still draw its own highlight. No file-processing code changed.

## Navbar hover, selected route, focus and geometry fix - 23 December 2026

|Observation|Root cause and fix|
|---|---|
|Primary hover selectors still matched the selected route, and icon/non-primary hover rules were not limited to hover-capable fine pointers|`index.css` now gates every navbar hover rule behind `@media (hover: hover) and (pointer: fine)` and excludes `[aria-current=page]` and `[data-active=true]` from primary hover. The selected route keeps its own background, text color and `box-shadow` indicator regardless of hover, clicks or dropdown toggles.|
|Firefox dropped the keyboard focus outline after ArrowDown opened a menu, Escape returned focus to its trigger, and the pointer had been used earlier|Firefox can report `:focus-visible` as false when JavaScript moves focus after a pointer interaction or animation frame. `Navigation.jsx` now records keyboard modality on the header (`data-keyboard` on non-modifier keydown, removed on pointerdown), and `index.css` shows the same focus outline for `:focus-visible` or keyboard-driven `:focus`. Mouse clicks do not leave a focus ring.|
|WebKit shifted the desktop navbar by 6 px between routes and themes at a 1280 px viewport|WebKit could add or remove its 12 px scrollbar between short and long pages or after theme changes, moving the layout across the `xl` breakpoint; `xl:gap-2` then changed the nav spacing by 32 px and centered position by 6 px. `index.css` now reserves a stable scrollbar gutter with `overflow-y: scroll`, uses one explicit 12 px WebKit scrollbar width in both themes, and `NavigationMenus.jsx` keeps a constant `gap-2` on desktop.|
|Touch interactions could retain a hover paint on icons or links|All hover declarations for `.ff-nav-icon`, primary links and dropdown links are now inside the fine-pointer media query, so touch emulation and touch-only browsers use resting or selected styles only.|

The active route is still derived only from the React Router pathname and canonical tool alias mapping. Dropdown open/closed state, focus and keyboard modality do not feed into the active class or indicator. The existing `Home` exact-match rule and the primary category/button sharing remain unchanged.

The regression suite now checks active-item hovering in dark and light themes, English and Hindi, desktop and mobile/touch states. Compiled CSS assertions reject unguarded navbar hover rules or hover rules that target the active primary route. Firefox and WebKit failures reproduced at the start of this fix now pass in the browser matrix. Physical touch hardware was not tested.
