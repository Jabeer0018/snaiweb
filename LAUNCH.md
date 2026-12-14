# Serve the study site

The extracted package includes the production export. For local use see START-HERE.txt.

For a shared instance, serve the project with Node.js 24 behind an HTTPS proxy. Set SNAI_ORIGIN to the full HTTPS origin without a trailing slash and PORT to the internal port. Run `node hosted.mjs` from the project root. Send traffic to that service and check /api/health. Only out/ is the public file root. Keep the project root private.

The hosted server grades custom exams at /api/paper. It disables local computer snapshots. Students can transfer progress using encrypted downloads. There is no database setup. Browser data belongs to a single origin, so pick a stable domain before classmates start studying.

Before going live, verify the rights to share course files and bundled Linux sources, test the actual HTTPS domain on student devices, and set appropriate traffic limits for grading and asset downloads. See linux-build/README.md.
