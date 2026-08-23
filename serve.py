import http.server
import socketserver

class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True

handler = http.server.SimpleHTTPRequestHandler
with ThreadingHTTPServer(("", 8765), handler) as httpd:
    print("serving on 8765")
    httpd.serve_forever()
