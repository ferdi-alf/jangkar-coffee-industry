---
name: upload-backend
type: reference
scope: global
version: 0.1.1
status: draft
description: Server side of file uploads for every stack (temporary uploads, upload_ids, collection allowlist, content sniffing, image re-encode, optional sanitized SVG, private files, cleanup, rate limit, web server hardening), implemented in starter A.
depends_on: [security-baseline, api-contract]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Starter A tests/Feature/Uploads/UploadTest.php passes (invalid type, spoofed content, size, rate limit, discard, sync ownership, purge, prune, SVG, signed URLs)"
---

# Upload backend

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

Decision: ADR-0014 (own UploadService, not medialibrary). Frontend counterpart: `FileDropzone` in `@workbench/ui-react/upload`. This reference covers the server.

## Lifecycle

```
FileDropzone ──POST /api/uploads {file, collection}──▶ store()  → row status=temporary, expires_at=now+24h
             ◀── 201 { id, original_name, mime, size, kind, url }

user removes a temporary file ──DELETE /api/uploads/{id}──▶ discard() → status=deleted, file removed after commit

form submit { …, upload_ids: [...] } ──▶ UploadService::sync($record, 'attachments', $ids, $user)
     new temporary ids of this user + collection, not expired → attached to $record
     attached ids still listed → kept
     attached ids missing from the list → deleted (file removed after commit)

scheduler: uploads:purge-expired (hourly) → temporary rows past expires_at → deleted
           uploads:prune-deleted (daily)  → deleted rows older than 90 days → row removed
```

Why `upload_ids` and never paths: a path sent by the client can point at someone else's file. An id is checked against owner, status, collection, and expiry inside the save transaction.

## Collections (`config/uploads.php`)

The client sends only a collection key. The server owns everything else.

```php
'attachments' => [
    'disk' => 'local',                 // private disk
    'visibility' => 'private',         // served through a signed URL
    'types' => $images + $documents,   // extension => MIME types detected from content
    'max_size_kb' => 10240,
    'max_files' => 10,                 // checked by sync()
    'image' => ['format' => 'webp', 'quality' => 85, 'max_dimension' => 2560],
    'permission' => null,              // optional gate key, e.g. 'documents.upload'
    'allow_svg' => false,              // true: accept .svg after sanitizing
],
```

Storage path: `{collection}/{yyyy}/{mm}/{uuid7}.{ext}` on the collection disk. The original name is kept only as display metadata (control characters and path parts removed).

## Checks in `store()`, in order

1. Collection exists (otherwise 422 on `collection`); optional permission gate.
2. Extension not in `blocked_extensions` (php, phar, html, js, svg, exe, …), unless it is `svg` in a collection with `allow_svg`.
3. Extension listed in the collection `types`.
4. Size ≤ `max_size_kb`.
5. MIME detected from the bytes (`finfo`) is one of the MIME types listed for that extension. The browser's `Content-Type` is ignored. An unreadable file (for example quarantined by antivirus) is rejected with 422, never 500.
6. Images in a collection with `image` settings are decoded and re-encoded with GD (default WebP):
   - EXIF orientation is applied, then EXIF is dropped;
   - polyglot payloads do not survive;
   - images are scaled down to `max_dimension`;
   - more than 40 MP is rejected (pixel bomb).
7. SVG (opt-in) is cleaned by `enshrined/svg-sanitize`: scripts, event handlers, and remote references are removed. A file that does not parse as SVG is rejected.

Errors use the API contract: 422 `VALIDATION_ERROR` with the reason under `errors.file`; the dropzone shows it on the item.

## Serving files

- Public collections: the disk URL (`/storage/...`), plain files only.
- Private collections: `Upload::url()` returns a 30-minute signed route `uploads.show`. `UploadFileController` answers with:
  - `X-Content-Type-Options: nosniff`;
  - `Content-Security-Policy: default-src 'none'; …; sandbox`;
  - inline only for images and PDF, attachment otherwise;
  - 404 once the upload is deleted.

## Web server: never execute anything under storage

Stored names are `{uuid}.{allowed ext}`, so this is a second line of defense, but it is required.

nginx (inside the `server` block, before the PHP location):

```nginx
location ^~ /storage/ {
    try_files $uri =404;
    location ~* \.(php|phtml|phar|pl|py|cgi|sh)$ { return 403; }
    add_header X-Content-Type-Options nosniff always;
}
```

Apache (`public/storage/.htaccess`, or the vhost):

```apache
<IfModule mod_php.c>
    php_flag engine off
</IfModule>
RemoveHandler .php .phtml .phar
RemoveType .php .phtml .phar
<FilesMatch "\.(php|phtml|phar|pl|py|cgi|sh)$">
    Require all denied
</FilesMatch>
Header always set X-Content-Type-Options "nosniff"
```

Also set `upload_max_filesize` and `post_max_size` (php.ini) and `client_max_body_size` (nginx) to at least the largest `max_size_kb`.

## Rate limit

`POST /api/uploads` uses the `uploads` limiter (30 per minute per user, `UPLOAD_RATE_LIMIT_PER_MINUTE`) in addition to `api-session`. A 429 carries `Retry-After`.

## Using it in a feature (profile A)

```php
// FormRequest
'upload_ids' => ['array', 'max:10'],
'upload_ids.*' => ['string', 'uuid'],

// Action, inside the transaction that saves the record
DB::transaction(function () use ($request, $article) {
    $article->update($request->safe()->except('upload_ids'));
    app(UploadService::class)->sync($article, 'attachments', $request->input('upload_ids', []), $request->user());
});
```

The model uses `App\Models\Concerns\HasUploads` (`$article->uploadsIn('attachments')`). The edit form loads attached files with `attachedItem(...)` (ui-react) so removing one only marks it until save.

## Profiles B and C

Same contract and lifecycle; the audited Go project (Phase 2) already has the strongest building blocks:
- `http.DetectContentType` plus an allowlist;
- re-encode to WebP;
- UUID names;
- size limit through `LimitReader`.

To add in starter B/C (Phase 9):
- an `uploads` table with `status`/`expires_at`;
- the `upload_ids` attach step with owner, status, collection, and expiry checks;
- private storage with signed URLs;
- the purge job.

## Files in starter A

| Concern | File |
| --- | --- |
| Config | `config/uploads.php` |
| Service | `app/Support/Uploads/UploadService.php`, `UploadCollection.php`, `ImageReencoder.php`, `SvgCleaner.php` |
| Model | `app/Models/Upload.php`, `app/Models/Concerns/HasUploads.php`, `app/Enums/UploadStatus.php` |
| HTTP | `app/Http/Controllers/Api/UploadController.php`, `app/Http/Controllers/UploadFileController.php`, `app/Http/Requests/StoreUploadRequest.php`, `app/Http/Resources/UploadResource.php`, `app/Policies/UploadPolicy.php` |
| Jobs | `app/Console/Commands/PurgeExpiredUploads.php`, `PruneDeletedUploads.php`, `routes/console.php` |
| Client | `resources/js/lib/uploads.ts` (`uploadsFor(collection)`) |
| Tests | `tests/Feature/Uploads/UploadTest.php` |
