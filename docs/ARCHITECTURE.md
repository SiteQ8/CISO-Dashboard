# How it is put together

- `website/` is the page, in plain HTML, CSS and JavaScript. It has no build step and loads nothing from other sites.
- `website/data/` holds the sample figures, one JSON file for each part of the page.
- `backend/app.py` is a FastAPI application with one endpoint for each part of the page.
- `backend/sample_metrics.py` is where the figures come from. As shipped, it reads the same files in `website/data/`.

When the page is opened on localhost it asks the API first, and reads the files if the API does not answer. On any other address it reads the files only.

If a function fails, the reason is written to the log of the API and the caller gets a plain error without it.
