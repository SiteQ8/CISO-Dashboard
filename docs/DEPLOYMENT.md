# Putting it on a server

The page alone is a folder of files. Copy `website/` to any web server and it shows what is in `website/data/`.

With the API:

1. Put a web server with a sign-in, and with TLS, in front of both ports. Neither the page nor the API has a sign-in of its own.
2. Set `API` in `website/app.js` to the address of the API. As long as it is localhost, a page opened from another machine reads the sample files.
3. Add the address of the page to `allow_origins` in `backend/app.py`.
4. Leave the ports in `docker-compose.yml` on 127.0.0.1, so that only the web server in front can reach them.
