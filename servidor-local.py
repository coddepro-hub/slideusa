# Servidor local para ver/testar a apresentação: python servidor-local.py -> http://localhost:8090
# Sem cache e com pedidos de trecho (HTTP Range), para dar para pular no vídeo como na hospedagem.
import functools, http.server, os, re


class Part:
    """Lê só n bytes do arquivo (o trecho pedido)."""
    def __init__(self, f, n): self.f, self.n = f, n
    def read(self, size=-1):
        size = self.n if size < 0 else min(size, self.n)
        data = self.f.read(size) if size > 0 else b''
        self.n -= len(data)
        return data
    def close(self): self.f.close()


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()

    def send_head(self):
        m = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', ''))
        path = self.translate_path(self.path)
        if not m or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        a, b = m.groups()
        if a == b == '':                                   # "bytes=-" não é um trecho: manda o arquivo inteiro
            return super().send_head()
        if a == '':                                        # "bytes=-500": os últimos 500 bytes
            start, end = max(size - int(b), 0), size - 1
        else:                                              # "bytes=100-" ou "bytes=100-199"
            start, end = int(a), min(int(b) if b else size - 1, size - 1)
        if start > end:
            self.send_response(416); self.send_header('Content-Range', f'bytes */{size}'); self.end_headers()
            return None
        f = open(path, 'rb'); f.seek(start)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        return Part(f, end - start + 1)


site = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site')
http.server.ThreadingHTTPServer(('', 8090), functools.partial(Handler, directory=site)).serve_forever()
