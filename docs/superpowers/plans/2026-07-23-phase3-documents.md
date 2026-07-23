# Phase 3: Document Storage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]` checkboxes.

**Goal:** Upload, list, view/download, and delete scanned proof documents per customer. Files are stored **outside the web root** and served only through an authenticated, owner-checked endpoint. Frontend adds a Documents tab with drag-and-drop upload and a thumbnail gallery.

**Architecture:** `multer` writes uploads to `lic-backend/uploads/` (gitignored, non-web-root) with random filenames; the `documents` table (already in schema) stores metadata + `stored_path`. A `GET /api/documents/:id/file` endpoint verifies JWT + ownership, then streams the file. Frontend uploads via `FormData`, shows thumbnails (images inline, PDF icon), and downloads/deletes through the authenticated API.

**Tech Stack:** Express + multer; Angular HttpClient (FormData, blob downloads).

## Global Constraints

- Allowed types: `image/jpeg`, `image/png`, `application/pdf` only. Max 5 MB.
- Uploads dir OUTSIDE web root; filenames randomized (never trust client name for storage).
- Every document access checks the customer's `owner_user_id = req.user.id`.
- Delete is a hard delete of the file + row, behind `requireRole(['agent'])`, with confirm on UI.
- Audit-log upload + delete.
- doc_type is one of a known set but free-text allowed.

---

### Task 1: Multer setup + documents module (backend)

**Files:**
- Modify: `lic-backend/package.json` (add `multer`)
- Create: `lic-backend/src/config/upload.js` (multer instance: dest, limits, fileFilter)
- Create: `lic-backend/src/modules/documents/documents.service.js`
- Create: `lic-backend/src/modules/documents/documents.controller.js`
- Create: `lic-backend/src/modules/documents/documents.routes.js`
- Modify: `lic-backend/src/app.js` (mount `/api/documents`)

**Interfaces:**
- `POST /api/documents` (multipart: `file`, `customer_id`, `doc_type`) → metadata.
- `GET /api/documents?customer_id=NN` → list metadata (no file bytes).
- `GET /api/documents/:id/file` → streams the file with correct `Content-Type` (auth + owner check).
- `DELETE /api/documents/:id` → removes file + row (agent-only).
- Service: `listByCustomer(ownerId, customerId)`, `add(ownerId, {customer_id, doc_type, file})`, `getOwned(ownerId, id)`, `remove(ownerId, id)`.

- [ ] Step 1: `npm install multer`; create `uploads/` with a `.gitkeep`; confirm `.gitignore` ignores `uploads/` contents but keeps the dir.
- [ ] Step 2: `config/upload.js` — `multer.diskStorage` to `uploads/`, random filename `crypto.randomUUID()+ext`; `limits.fileSize = 5MB`; `fileFilter` rejects non jpg/png/pdf.
- [ ] Step 3: `documents.service.js` — ownership-checked queries; `add` inserts row; `remove` fetches owned row, `fs.unlink`s the file, deletes row.
- [ ] Step 4: `documents.controller.js` — upload handler (multer middleware + validate customer ownership before insert; if not owned, unlink the temp file and 403); list; streamFile (verify owned, `res.setHeader Content-Type`, `fs.createReadStream`); delete. Audit on add/delete.
- [ ] Step 5: `documents.routes.js` + mount in app.js.
- [ ] Step 6: Manual curl: upload a PNG + a PDF for a customer, list, GET file (verify bytes/type), unauthorized GET (401), delete.
- [ ] Step 7: Commit `feat(backend): document upload, authenticated serve, delete`.

---

### Task 2: Document model + service (frontend)

**Files:**
- Create: `lic-frontend/src/app/core/models/document.model.ts`
- Create: `lic-frontend/src/app/core/services/document.service.ts`

**Interfaces:**
- `DocumentService.list(customerId)`, `.upload(customerId, docType, file)`, `.fileUrl(id)` (not used directly — needs auth), `.download(id)` (blob via HttpClient with auth header), `.remove(id)`.

- [ ] Step 1: `Document` interface (id, customer_id, doc_type, original_name, mime_type, size_bytes, created_at).
- [ ] Step 2: Service — `upload` posts `FormData`; `download(id)` GETs `responseType:'blob'` then triggers a browser save; `thumb(id)` returns an object URL observable for image previews (GET blob → `URL.createObjectURL`).
- [ ] Step 3: `ng build` — success.
- [ ] Step 4: Commit `feat(frontend): document model + service`.

---

### Task 3: Documents tab — drag-drop upload + gallery (frontend)

**Files:**
- Create: `lic-frontend/src/app/features/customers/documents/documents-tab.component.{ts,html,scss}`
- Modify: `customer-detail.component.{ts,html}` (replace Documents placeholder with `<app-documents-tab [customerId]="id">`)
- Modify: en/ta i18n (DOCS.* keys)

**Interfaces:**
- Input `customerId`. Shows doc-type selector, drag-drop zone (+ file picker), validates type/size client-side, uploads, refreshes gallery. Gallery: image thumbnails / PDF icon, filename, download + delete (confirm).

- [ ] Step 1: Add DOCS.* i18n keys (upload, drop-here, type labels, delete-confirm, empty).
- [ ] Step 2: Build drag-drop zone (dragover/drop handlers) + hidden file input; client validation (type in jpg/png/pdf, ≤5MB) with friendly errors.
- [ ] Step 3: Gallery grid: for images fetch a thumbnail blob → object URL; PDFs show an icon; each card has filename, size, download, delete (confirm).
- [ ] Step 4: Wire into detail Documents tab.
- [ ] Step 5: `ng build`; manual: upload image + PDF, see thumbnails, download, delete.
- [ ] Step 6: Commit `feat(frontend): documents tab with drag-drop upload + gallery`.

---

## Self-Review

**Spec coverage:** upload per customer (T1/T3), types jpg/png/pdf + size validation (T1/T3), stored outside web root + non-guessable names (T1), authenticated serve only (T1), view/download/delete with confirm (T3), audit (T1). Doc types from spec surfaced in the type selector (T3).

**Placeholder scan:** none — Documents tab now real.

**Type consistency:** `listByCustomer`/`add`/`getOwned`/`remove` naming consistent with other modules; frontend `DocumentService` mirrors endpoints.
