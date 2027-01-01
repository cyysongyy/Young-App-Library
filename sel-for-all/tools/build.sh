#!/bin/sh
# Rebuild 注音 and the font after editing Chinese text.
# Needs node, and: pip install pypinyin fonttools brotli
# Huninn-Regular.ttf: https://github.com/google/fonts/tree/main/ofl/huninn
cd "$(dirname "$0")/.." || exit 1
node tools/strings.js | python3 tools/build_zhuyin.py > zhuyin.js || exit 1
cat data.js school.js quest.js app.js zhuyin.js index.html > /tmp/fi-text.txt
pyftsubset "${HUNINN:-tools/Huninn-Regular.ttf}" --text-file=/tmp/fi-text.txt \
  --unicodes=U+0020-007E,U+3105-3129,U+02CA,U+02C7,U+02CB,U+02D9,U+2013,U+2212,U+00D7,U+00F7 --flavor=woff2 --output-file=huninn-subset.woff2
