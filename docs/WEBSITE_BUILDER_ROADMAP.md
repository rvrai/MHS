# Website Builder — Roadmap & Gap Analysis

> Maps the delivered drag-and-drop page builder against the full production spec, with a prioritized roadmap.

## Delivered (in `packages/super-admin` → "Page Builder" nav, `/pages`)

| Capability | Status |
|---|---|
| WYSIWYG canvas with live rendering | ✅ |
| Drag-and-drop components from palette | ✅ (native HTML5 DnD) |
| Reorder / duplicate / delete blocks | ✅ |
| Content + design inspector (colors, fonts, sizes, alignment) | ✅ |
| Undo / redo | ✅ (structural history) |
| Preview mode | ✅ |
| **Responsive breakpoints** (desktop / tablet / mobile) | ✅ |
| **Per-page SEO** (title, meta description, slug) | ✅ |
| **Publish workflow** (draft / published) | ✅ |
| **HTML export** (standalone `.html` incl. SEO meta) | ✅ |
| Templates (save / load / list) | ✅ |
| Server persistence (`PageTemplate` + `/api/page-templates`) | ✅ |
| 17 component types (Hero, Heading, Text, Image, Button, Columns, Features, Testimonial, Gallery, Video, CTA, Newsletter, Divider, Spacer, **Pricing**, **FAQ**, **Logo Cloud**) | ✅ |

## Gap analysis vs the full spec

| Spec area | Current state | Priority |
|---|---|---|
| Rich text editing (Slate/ProseMirror) | Plain text/textarea only | Medium |
| Snap-to-grid / alignment guides | Not implemented (basic drop-to-reorder only) | Medium |
| Asset/media library (upload, search, CDN) | URL inputs only | Medium |
| Dynamic data binding / repeaters (CMS collections, e-commerce) | Static blocks | Large |
| Roles/permissions (editor/contributor) | Super Admin only (server RBAC exists) | Medium |
| Version history / rollback | Undo/redo + timestamps only | Medium |
| Publishing → static build/deploy (Jamstack) | Status flag only | Large |
| Multi-language content | None | Large |
| Keyboard-accessible drag (arrow-key move) | None | Medium |
| E-commerce/payments/analytics integrations | None | Large |
| i18n, theme tokens, SDK/plugin system | None | Large |

## Prioritized roadmap

1. **Keyboard drag + click-to-add** (a11y) — small
2. **Snap-to-grid + alignment guides** (dnd-kit or custom overlay) — medium
3. **Asset library** (S3/Cloudinary upload + picker) — medium
4. **Rich text** (Lexical/Slate) — medium
5. **Version history + rollback** — medium
6. **Roles/permissions wiring** (tie existing RBAC to page editing) — medium
7. **Dynamic data binding / collections** — large
8. **Static publish pipeline** (build + CDN deploy) — large
