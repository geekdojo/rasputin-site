---
title: "Install reports"
# The section itself is never built: no /installed/ page and no index.xml, so
# nothing lists or links the report pages. Its children come from
# _content.gotmpl, one page per answer to "where did you first hear about
# Rasputin?" (geekdojo/geekdojo-brain#1210).
build:
  render: never
  list: never
cascade:
  layout: installed
  params:
    noindex: true
  sitemap:
    disable: true
  build:
    list: never
    render: always
---
