#!/bin/sh
set -eu
cd "$(dirname "$0")"
out=Sources/Visionary/Resources/index.html
{
 sed '/<title>/,$d' web/index.html
 echo '<title>Visionary · Mission Control</title><style>'
 cat web/style.css
 echo '</style></head>'
 sed -n '/<body>/,/<main>/p' web/index.html
 echo '<script>'
 cat web/graph.js web/model.js web/app.js
 echo '</script></body></html>'
} > "$out"
