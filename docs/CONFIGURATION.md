# What can be set

| What | Where | As shipped |
| --- | --- | --- |
| Folder of the sample files | `DATA_DIR`, read by `backend/sample_metrics.py` | `website/data` |
| Addresses that may read the API from a browser | `allow_origins` in `backend/app.py` | `localhost:8080` and `127.0.0.1:8080` |
| Address of the API | `API`, at the top of `website/app.js` | `http://localhost:8000` |
| Ports, and who can reach them | `docker-compose.yml` | 8080 and 8000, this computer only |
| Note about sample figures | `sample` in what `/kpis` returns | `true` |

Keep passwords and keys for your sources in environment variables, not in the repository.
