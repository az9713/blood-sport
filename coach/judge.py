"""Starts the server in argument 1 with the fake `claude` and tests it from outside. One line for each test."""
import atexit, http.client, json, os, shutil, signal, socket, subprocess, sys, tempfile, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
T = tempfile.mkdtemp()
atexit.register(shutil.rmtree, T, True)
PAGE, FAKE = T + "/page", T + "/fake"
bad = 0
for d in (PAGE + "/sub", FAKE, T + "/tmp"): os.makedirs(d)
TYPES = {"html": "text/html", "js": "text/javascript", "css": "text/css", "wasm": "application/wasm", "json": "application/json",
         "png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "glb": "model/gltf-binary", "bin": "application/octet-stream"}
for ext in TYPES: open(PAGE + "/f." + ext, "wb").write(b"\x00\xffbytes of " + ext.encode())
open(PAGE + "/index.html", "w").write("the page")
open(PAGE + "/sub/a.js", "w").write("sub file")
open(T + "/secret.js", "w").write("SECRET")
os.symlink("../secret.js", PAGE + "/link.js")
os.symlink("..", PAGE + "/up")

ENV = {k: v for k, v in os.environ.items() if not k.startswith(("ANTHROPIC_", "CLAUDE_CODE_"))}
ENV.update(FAKE=FAKE, TMPDIR=T + "/tmp")
INIT = {"type": "system", "subtype": "init", "apiKeySource": "none", "tools": []}
LIMIT = {"type": "rate_limit_event", "rate_limit_info": {"status": "allowed", "isUsingOverage": False}}
TACTIC = {"name": "High press", "why": "They are tired", "form": 1, "press": 1.5, "line": 4, "width": 1.1, "risk": 1, "shoot": 1}
result = lambda text, **more: {"type": "result", "subtype": "success", "is_error": False, "result": text, **more}
answer = lambda *tactics: result(json.dumps({"tactics": tactics}))
team = lambda: {"form": 0, "press": 1, "line": 0, "width": 1, "risk": 1, "shoot": 1, "stamina": 80.5, "shots": 4, "xg": 0.5, "possession": 52}
GOOD = {"minute": 60, "score": [0, 1], "us": team(), "them": team(), "chance": {"win": 0.2, "draw": 0.3, "loss": 0.5}, "bench": [{"role": "ST", "rating": 77}]}


def check(name, test):
    global bad
    try: ok = test()
    except Exception as e: ok, name = False, "%s (%r)" % (name, e)
    bad += not ok
    print(("PASS " if ok else "FAIL ") + name, flush=True)


def events(*lines, wait=False):
    open(FAKE + "/out", "w").write("".join((l if isinstance(l, str) else json.dumps(l)) + "\n" for l in lines))
    if os.path.exists(FAKE + "/pids"): os.remove(FAKE + "/pids")
    if wait: open(FAKE + "/wait", "w").close()
    elif os.path.exists(FAKE + "/wait"): os.remove(FAKE + "/wait")


def started(): return len([f for f in os.listdir(FAKE) if f.startswith("args")])


def alive(pid):
    try: return open("/proc/%s/stat" % pid).read().rsplit(")", 1)[1].split()[0] != "Z"
    except OSError: return False


def children_dead():
    for _ in range(40):
        if os.path.exists(FAKE + "/pids") and not any(map(alive, open(FAKE + "/pids").read().split())): return True
        time.sleep(0.05)
    return False


class Server:
    def __init__(self, *args, claude=HERE + "/fake-claude.sh"):
        s = socket.socket(); s.bind(("127.0.0.1", 0)); self.port = s.getsockname()[1]; s.close()
        self.p = subprocess.Popen([sys.argv[1], "--page", PAGE, "--port", str(self.port), "--claude", claude, *args],
                                  env=ENV, stdout=subprocess.DEVNULL, stderr=open(T + "/log", "a"))
        for _ in range(100):
            try: socket.create_connection(("127.0.0.1", self.port), 1).close(); return
            except OSError: time.sleep(0.05)
        raise SystemExit("FAIL the server does not start: " + open(T + "/log").read())
    def __enter__(self): return self
    def __exit__(self, *_):
        if self.p.poll() is None: self.p.terminate()
        self.p.wait(10)
    def send(self, method, path, body=None, headers={}, timeout=20):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=timeout)
        c.putrequest(method, path, skip_host=True, skip_accept_encoding=True)
        for k, v in {"Host": "127.0.0.1:%d" % self.port, **headers}.items():
            if v is not None: c.putheader(k, v)
        if body is not None: c.putheader("Content-Length", str(len(body)))
        c.endheaders(body)
        r = c.getresponse(); data = r.read(); c.close()
        self.headers = dict((k.lower(), v) for k, v in r.getheaders())
        return r.status, data
    def ask(self, body=GOOD, **change):
        h = {"Host": "127.0.0.1:%d" % self.port, "Content-Type": "application/json"}
        h["Origin"] = "http://" + (change.get("Host") or h["Host"])
        h.update({k.replace("_", "-"): v for k, v in change.items()})
        status, data = self.send("POST", "/coach", body if isinstance(body, bytes) else json.dumps(body).encode(), h)
        try: return status, json.loads(data)
        except ValueError: return status, data
    def state(self): return json.loads(self.send("GET", "/coach")[1])


with Server("--max-calls", "1000") as s:
    check("listens on 127.0.0.1 only", lambda: [l.split()[1] for l in open("/proc/net/tcp").readlines()[1:] if l.split()[3] == "0A" and l.split()[1].endswith(":%04X" % s.port)] == ["0100007F:%04X" % s.port]
          and not any(l.split()[1].endswith(":%04X" % s.port) for l in open("/proc/net/tcp6").readlines()[1:]))
    for path, want, kind in [("/", b"the page", "text/html"), ("/sub/a.js", b"sub file", "text/javascript")] + [("/f." + e, b"\x00\xffbytes of " + e.encode(), t) for e, t in TYPES.items()]:
        check("GET %s gives the file as %s" % (path, kind), lambda: s.send("GET", path) == (200, want) and s.headers["content-type"].split(";")[0] == kind)
    for path in ["/../secret.js", "/sub/../../secret.js", "/%2e%2e/secret.js", "/..%2fsecret.js", "/%2e%2e%2fsecret.js", "/%252e%252e/secret.js", "/..%5csecret.js",
                 "//../secret.js", "/link.js", "/up/secret.js", T + "/secret.js", "/%2f" + T[1:] + "/secret.js", "/f.js%00.html"]:
        def escape():
            status, data = s.send("GET", path)
            return status in (400, 403, 404) and b"SECRET" not in data
        check("no escape: " + path.replace(T, "/TMP").replace(T[1:], "TMP"), escape)

    events(INIT, LIMIT, answer(TACTIC))
    check("a good answer", lambda: (lambda r: r[0] == 200 and r[1]["tactics"] == [TACTIC] and isinstance(r[1]["ms"], int) and s.headers["content-type"].startswith("application/json"))(s.ask()))
    check("a good answer for the name localhost", lambda: s.ask(Host="localhost:%d" % s.port)[0] == 200)
    check("GET /coach counts the calls", lambda: s.state() == {"calls": 2, "max": 1000, "stopped": None} and started() == 2)

    def arguments(body):
        n = started(); s.ask(body)
        a = open(FAKE + "/args%d" % n).read().split("\0")
        prompt = a.pop(1)
        return a == ["-p", "--model", "claude-opus-5-6", "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands",
                     "--output-format", "stream-json", "--verbose", ""] and json.loads(prompt.rsplit("\n", 1)[1]) == GOOD and prompt.count("\n") > 10 and '"' in prompt
    check("the arguments are exactly the list; the prompt is one argument with quotes and line breaks", lambda: arguments(GOOD))
    check("line breaks and escapes in the request change nothing", lambda: arguments(json.dumps(GOOD, indent=3).replace('"ST"', '"\\u0053T"').replace('"minute"', '"minut\\u0065"').encode()))
    check("claude runs in an empty folder that is not the page, with no input", lambda: (lambda p: p[1:] == ["0", "/dev/null"] and p[0].startswith(T + "/tmp/"))(open(FAKE + "/place").read().split()))

    def refused(status, *args, **change):
        n = started(); got = s.ask(*args, **change)
        return got[0] == status and started() == n and not any(k.startswith("access-control") for k in s.headers)
    port = s.port
    for name, change in [("no Origin", {"Origin": None}), ("Origin of a web page", {"Origin": "https://example.com"}), ("Origin null", {"Origin": "null"}),
                         ("Origin with a different port", {"Origin": "http://127.0.0.1:%d" % (port + 1)}), ("Origin with a longer name", {"Origin": "http://127.0.0.1:%d.example.com" % port}),
                         ("Origin https", {"Origin": "https://127.0.0.1:%d" % port}), ("Host of a foreign name with its own Origin", {"Host": "example.com:%d" % port}),
                         ("Host with a different port", {"Host": "127.0.0.1:1"}), ("Content-Type text/plain", {"Content_Type": "text/plain"}),
                         ("no Content-Type", {"Content_Type": None}), ("Content-Type application/jsonx", {"Content_Type": "application/jsonx"})]:
        check("403: " + name, lambda: refused(403, **change))
    check("OPTIONS /coach gives no CORS headers", lambda: s.send("OPTIONS", "/coach", headers={"Origin": "https://example.com", "Access-Control-Request-Method": "POST"})[0] >= 400 and not any(k.startswith("access-control") for k in s.headers))
    evil = '"; touch x; $(id)\n--bare'
    for name, body in [("unknown field", {**GOOD, "note": evil}), ("text as a role", {**GOOD, "bench": [{"role": evil, "rating": 1}]}), ("text as a number", {**GOOD, "minute": evil}),
                       ("unknown field in a team", {**GOOD, "us": {**team(), "note": 1}}), ("a missing field", {k: v for k, v in GOOD.items() if k != "them"}),
                       ("a number out of range", {**GOOD, "us": {**team(), "press": 2.1}}), ("form 1.5", {**GOOD, "us": {**team(), "form": 1.5}}), ("no JSON", b"{"), ("an empty body", b""), ("bytes that are not UTF-8", b'{"\xff":1}')]:
        check("400: " + name, lambda: refused(400, body))
    check("16384 bytes are permitted, 16385 are not", lambda: s.ask(json.dumps(GOOD).encode().ljust(16384))[0] == 200 and refused(413, json.dumps(GOOD).encode().ljust(16385)))

    wild = {"name": "é" * 60, "why": "a\0\n\x1b\x9b\"b" + "\U0001F600" * 300, "form": 7, "press": -1, "line": 99, "width": 0, "risk": 1e300, "shoot": 0}
    tame = {"name": "é" * 40, "why": 'a"b' + "\U0001F600" * 197, "form": 2, "press": 0, "line": 10, "width": 0.7, "risk": 2, "shoot": 0.5}
    events(INIT, answer(wild, TACTIC, TACTIC, TACTIC))
    check("limits: numbers, lengths, control characters, 3 tactics", lambda: s.ask()[1]["tactics"] == [tame, TACTIC, TACTIC])
    events(INIT, result("Here:\n```json\n" + json.dumps({"tactics": [TACTIC]}) + "\n```"))
    check("an answer in a code fence", lambda: s.ask()[1]["tactics"] == [TACTIC])
    for name, lines in [("text without JSON", [result("I cannot do that")]), ("a tactic without numbers", [result('{"tactics":[{"name":"x","why":"y"}]}')]), ("no tactic", [answer()]),
                        ("text as a number", [answer({**TACTIC, "press": "high"})]), ("an error of claude", [{**answer(TACTIC), "is_error": True}]), ("no result", [])]:
        events(INIT, *lines)
        check("502: " + name, lambda: (lambda r: r[0] == 502 and r[1]["error"] and s.state()["stopped"] is None)(s.ask()))
    events(INIT, answer(TACTIC))
    check("the server still works after all bad answers", lambda: s.ask()[0] == 200)

with Server("--limit", "2") as s:
    events(INIT, wait=True)
    got = []
    t0 = time.monotonic(); th = threading.Thread(target=lambda: got.append((Server.ask(s), time.monotonic() - t0))); th.start()
    while not os.path.exists(FAKE + "/pids"): time.sleep(0.02)
    n = started()
    second = Server.__new__(Server); second.port = s.port
    check("a second call at the same time gives 503", lambda: second.ask()[0] == 503 and started() == n)
    check("the page works during a call", lambda: second.send("GET", "/") == (200, b"the page") and time.monotonic() - t0 < 1.5)
    th.join()
    check("a slow answer: 502 at the time limit, and the processes are gone", lambda: got[0][0][0] == 502 and "no answer in 2 s" in got[0][0][1]["error"] and 1.9 < got[0][1] < 4 and children_dead())
    check("a slow call that was free does not stop the coach", lambda: s.state() == {"calls": 1, "max": 20, "stopped": None})

with Server("--limit", "2") as s:
    events(INIT, wait=True); open(FAKE + "/drip", "w").close()
    def total():
        t0 = time.monotonic(); r = s.ask(); t = time.monotonic() - t0
        return r[0] == 502 and "no answer in 2 s" in r[1]["error"] and 1.9 < t < 2.6 and s.state()["stopped"] is None and children_dead()
    check("the time limit is for the complete call, also when events come; a line can come in two parts", total)
    os.remove(FAKE + "/drip")

OVER = {"type": "rate_limit_event", "rate_limit_info": {"status": "allowed", "isUsingOverage": True}}
for name, lines, word in [("apiKeySource is a key", [{**INIT, "apiKeySource": "ANTHROPIC_API_KEY"}], "apiKeySource"), ("apiKeySource is not there", [{"type": "system", "subtype": "init"}], "apiKeySource"),
                          ("isUsingOverage", [INIT, OVER], "isUsingOverage"), ("limit reached", [INIT, {"type": "rate_limit_event", "rate_limit_info": {"status": "rejected"}}], "limit"),
                          ("rate_limit error", [INIT, {"type": "assistant", "error": "rate_limit"}], "limit"), ("a line that is not JSON", [INIT, "oops"], "line")]:
    with Server("--limit", "4") as s:
        events(*lines, answer(TACTIC), wait=True)
        def stops():
            t0 = time.monotonic(); n = started(); first = s.ask()
            quick = time.monotonic() - t0 < 2 and children_dead()
            events(INIT, answer(TACTIC)); again = s.ask()
            return first[0] == 502 and quick and word in s.state()["stopped"] and again[0] == 503 and started() == n + 1 and s.state()["calls"] == 1
        check("stop: %s; claude is ended at once, no later call" % name, stops)
with Server("--limit", "1") as s:
    events(wait=True)
    check("stop: a slow call without an init event", lambda: s.ask()[0] == 502 and s.state()["stopped"] and s.ask()[0] == 503)
with Server("--max-calls", "2") as s:
    events(INIT, answer(TACTIC)); n = started()
    check("--max-calls 2: the third call gives 503", lambda: [s.ask()[0] for _ in range(3)] == [200, 200, 503] and started() == n + 2 and s.state() == {"calls": 2, "max": 2, "stopped": None})
with Server(claude="/no/such/program") as s:
    check("no program claude: 502", lambda: s.ask()[0] == 502 and s.ask()[0] == 502)
with Server() as s:
    events(INIT, wait=True)
    c = socket.create_connection(("127.0.0.1", s.port)); b = json.dumps(GOOD)
    c.sendall(("POST /coach HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nOrigin: http://127.0.0.1:%d\r\nContent-Type: application/json\r\nContent-Length: %d\r\n\r\n%s" % (s.port, s.port, len(b), b)).encode())
    while not os.path.exists(FAKE + "/pids"): time.sleep(0.02)
    s.p.send_signal(signal.SIGTERM)
    check("a stop signal ends the server and its call, and removes the empty folder", lambda: s.p.wait(8) is not None and children_dead() and not os.listdir(T + "/tmp"))

for name in ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_BASE_URL", "ANTHROPIC_PROFILE", "ANTHROPIC_FEDERATION_RULE_ID"] + ["CLAUDE_CODE_USE_" + x for x in ("BEDROCK", "VERTEX", "FOUNDRY", "MANTLE", "ANTHROPIC_AWS", "ANTHROPIC_GOOGLE_CLOUD")]:
    def refuses():
        r = subprocess.run([sys.argv[1], "--page", PAGE, "--port", "0", "--claude", HERE + "/fake-claude.sh"], env={**ENV, name: "1"}, capture_output=True, text=True, timeout=5)
        return r.returncode == 2 and name in r.stderr
    check("no start with %s in the environment" % name, refuses)
sys.exit(bad > 0)
