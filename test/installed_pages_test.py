#!/usr/bin/env python3
"""Functional tests for the /installed/<source>/ install-report pages
(geekdojo/geekdojo-brain#1210), run against a production build.

The control plane's install report opens one of these pages; GoatCounter counts
the page load and the weekly growth read sums the counts per source. A page that
is missing, indexed, listed or linked is silent: the count just reads wrong. So
this checks the built site, not the templates.

Run:  hugo --minify --gc && python3 test/installed_pages_test.py public
"""

import os
import re
import sys

SOURCES = ["search", "youtube", "reddit-forum", "social", "directory", "friend", "other", "unknown"]
BASE = "https://rasputin.geekdojo.com"
COUNTER = re.compile(r'<script[^>]*data-goatcounter=["\']?https://geekdojo-rasputin\.goatcounter\.com/count[^>]*>')
SCRIPT = re.compile(r"<script\b([^>]*)>(.*?)</script>", re.S)
# The campaign partial is the only script carrying its storage key; the report
# script is the only one naming the campaign event.
CAMPAIGN_KEY = '"rasputin-campaign"'
REPORT_EVENT = '"installed-campaign-"'
SCANNED = (".html", ".xml", ".txt", ".md", ".json")

failures = []


def check(label, ok, detail=""):
    print(("  ok   " if ok else "  FAIL ") + label + (("  — " + detail) if detail and not ok else ""))
    if not ok:
        failures.append(label)


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def is_alias(html):
    # Hugo's alias redirect stubs: no baseof, no counter, nothing to capture.
    return 'http-equiv=refresh' in html or 'http-equiv="refresh"' in html


def campaign_scripts(html):
    return [m for m in SCRIPT.finditer(html) if CAMPAIGN_KEY in m.group(2)]


def main(public):
    installed = os.path.join(public, "installed")

    # TC-1210-01: exactly the eight source directories, each with index.html, and
    # no section page or feed of its own.
    entries = sorted(os.listdir(installed)) if os.path.isdir(installed) else []
    check("TC-1210-01 /installed/ holds exactly the eight source directories",
          entries == sorted(SOURCES), "found %s" % entries)
    for name in ("index.html", "index.xml"):
        check("TC-1210-01 /installed/ has no %s" % name,
              not os.path.exists(os.path.join(installed, name)))

    for s in SOURCES:
        page = os.path.join(installed, s, "index.html")
        if not os.path.isfile(page):
            check("TC-1210-01 /installed/%s/ exists" % s, False, "missing " + page)
            continue
        check("TC-1210-01 /installed/%s/ exists" % s, True)
        html = read(page)
        head, _, rest = html.partition("</head>")

        # TC-1210-02: noindex, one counter, one campaign partial ahead of it in
        # <head>, and a clean canonical.
        check("TC-1210-02 %s noindex" % s,
              re.search(r'<meta name=["\']?robots["\']? content=["\']?noindex["\']?>', head) is not None)
        counters = COUNTER.findall(html)
        check("TC-1210-02 %s exactly one count.js" % s, len(counters) == 1, "found %d" % len(counters))
        camp = campaign_scripts(html)
        check("TC-1210-02 %s exactly one campaign partial" % s, len(camp) == 1, "found %d" % len(camp))
        cm = COUNTER.search(head)
        check("TC-1210-02 %s campaign partial in <head> before count.js" % s,
              len(camp) == 1 and cm is not None and camp[0].end() <= cm.start()
              and "window.rasputinCampaign" in camp[0].group(2))
        canon = re.search(r'<link rel=["\']?canonical["\']? href=["\']?([^"\' >]+)', head)
        want = "%s/installed/%s/" % (BASE, s)
        check("TC-1210-02 %s canonical is %s" % (s, want),
              canon is not None and canon.group(1) == want,
              canon.group(1) if canon else "no canonical")

        # TC-1210-05: <main> has a heading, one thank-you line and a /docs/ link;
        # no form, no counted claim, no tracking text; only the three scripts.
        main_m = re.search(r"<main>(.*?)</main>", rest, re.S)
        body = main_m.group(1) if main_m else ""
        text = SCRIPT.sub("", body)
        plain = re.sub(r"<[^>]+>", " ", text)
        check("TC-1210-05 %s heading" % s, re.search(r"<h1\b", text) is not None)
        paras = re.findall(r"<p>(.*?)</p>", text, re.S)
        thanks = [p for p in paras if re.search(r"\bthank", p, re.I)]
        check("TC-1210-05 %s one thank-you line" % s, len(thanks) == 1, "found %d" % len(thanks))
        check("TC-1210-05 %s links /docs/" % s, re.search(r'<a href=["\']?/docs/["\'> ]', text) is not None)
        check("TC-1210-05 %s no form" % s, "<form" not in html)
        bad = re.search(r"\b(counted|tracking|track|campaign|storage|stored|cookie|analytics)\b", plain, re.I)
        check("TC-1210-05 %s no counted claim or tracking text" % s, bad is None,
              bad.group(0) if bad else "")
        scripts = list(SCRIPT.finditer(html))
        reports = [m for m in SCRIPT.finditer(body) if REPORT_EVENT in m.group(2)]
        check("TC-1210-05 %s only count.js, the partial and one report script" % s,
              len(scripts) == 3 and len(reports) == 1 and len(counters) == 1 and len(camp) == 1,
              "found %d scripts" % len(scripts))
        check("TC-1210-05 %s report script ends <main>" % s,
              len(reports) == 1 and body.rstrip().endswith(reports[0].group(0)))

    # TC-1210-03: absent from the sitemap.
    sitemap = read(os.path.join(public, "sitemap.xml"))
    check("TC-1210-03 sitemap has no /installed/", "/installed/" not in sitemap)

    # TC-1210-04, TC-1210-05, TC-1210-02 (other pages): walk everything else.
    linked, report_elsewhere, partial_missing = [], [], []
    for root, _, files in os.walk(public):
        if os.path.commonpath([root, installed]) == installed:
            continue
        for f in files:
            if not f.endswith(SCANNED):
                continue
            path = os.path.join(root, f)
            data = read(path)
            rel = os.path.relpath(path, public)
            if "/installed/" in data:
                linked.append(rel)
            if f.endswith(".html"):
                if REPORT_EVENT in data:
                    report_elsewhere.append(rel)
                if not is_alias(data) and len(campaign_scripts(data)) != 1:
                    partial_missing.append(rel)
    check("TC-1210-04 no file outside /installed/ references /installed/", not linked, ", ".join(linked))
    check("TC-1210-05 report script on no page outside /installed/", not report_elsewhere,
          ", ".join(report_elsewhere))
    check("TC-1210-02 every other page has exactly one campaign partial", not partial_missing,
          ", ".join(partial_missing))

    if failures:
        print("%d check(s) failed" % len(failures))
        return 1
    print("all checks passed")
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: installed_pages_test.py <public dir>")
    sys.exit(main(sys.argv[1]))
