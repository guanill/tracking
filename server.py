import http.server
import os
import sys
import threading
import time

PORT = 8080
TIMEOUT = 3  # seconds without heartbeat before shutdown

last_heartbeat = time.time()

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        global last_heartbeat
        if self.path == '/heartbeat':
            last_heartbeat = time.time()
            self.send_response(204)
            self.end_headers()
            return
        return super().do_GET()

    def log_message(self, format, *args):
        # Suppress heartbeat logs, show everything else
        if '/heartbeat' not in (args[0] if args else ''):
            super().log_message(format, *args)

def watchdog():
    while True:
        time.sleep(0.5)
        if time.time() - last_heartbeat > TIMEOUT:
            print("\nNo heartbeat — browser tab closed. Shutting down.")
            os._exit(0)

os.chdir(os.path.dirname(os.path.abspath(__file__)))
threading.Thread(target=watchdog, daemon=True).start()

print(f"Gym Tracker running on http://localhost:{PORT}")
print("Server will auto-stop when you close the browser tab.")

with http.server.HTTPServer(('', PORT), Handler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
