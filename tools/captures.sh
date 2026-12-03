#!/usr/bin/env bash
# Writes docs/reference/widgets/assets/<Name>.png from tools/captures.
#
#   tools/captures.sh                 every widget
#   tools/captures.sh Button Label    those two
#
# A capture needs a display: this starts Xvfb, and the runtime fills the panel
# and asks the control for its own pixels. Set BINTANA to a built runtime.
set -uo pipefail
cd "$(dirname "$0")/.."

BINTANA=${BINTANA:-}
if [[ -z $BINTANA ]]; then
    for c in ../bintana/build/bintana /usr/bin/bintana /usr/local/bin/bintana; do
        if [[ -x $c ]]; then BINTANA=$c; break; fi
    done
fi
if [[ -z $BINTANA || ! -x $BINTANA ]]; then
    echo "captures: no runtime: set BINTANA=<path to bintana>" >&2
    exit 2
fi
if ! command -v xvfb-run >/dev/null 2>&1; then
    echo "captures: no xvfb-run; install xvfb" >&2
    exit 2
fi

# The reference is written in English; a calendar in the build machine's
# locale would be the one picture that is not. CAPTURE_LANG overrides it.
export LANG=${CAPTURE_LANG:-C.UTF-8}
export LANGUAGE=${CAPTURE_LANGUAGE:-en}

exec xvfb-run -a "$BINTANA" tools/captures "$@"
