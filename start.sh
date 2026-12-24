#!/bin/bash
# Serves the page on localhost (needed for the mic and for saving recordings to data/) and opens Chrome.
cd "$(dirname "$0")"
(sleep 1; open -a "Google Chrome" http://localhost:8643) &
python3 server.py
