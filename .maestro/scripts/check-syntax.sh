#!/bin/sh
# Checks every flow without a device: (1) Maestro's own YAML reader (maestro-orchestra from the installed Maestro, the one that
# `maestro test` uses) parses each file, (2) lint.mjs checks that runFlow/runScript files exist, that every `id:` is a testID the app
# (or the probe) really has, and that the env variables a subflow needs are passed. Usage: .maestro/scripts/check-syntax.sh [files...]
set -e
cd "$(dirname "$0")/../.."
LIB="$HOME/.maestro/lib"
# the lib folder may hold two Maestro versions; use the newest one's jars plus the third-party libraries
VER=$("$HOME/.maestro/bin/maestro" --version 2>/dev/null | tail -1)
CP=$(ls "$LIB"/*.jar | grep -E "maestro-.*-[0-9]+\.[0-9]+\.[0-9]+\.jar" | grep -v -- "-$VER.jar" | grep -E "maestro-" >/dev/null 2>&1; ls "$LIB"/*.jar | awk -v v="-$VER.jar" '/maestro-.*-[0-9]+\.[0-9]+\.[0-9]+\.jar$/ { if (index($0, v) == 0) next } { print }' | tr '\n' ':')
OUT="${TMPDIR:-/tmp}/dobranoc-maestro-check"
mkdir -p "$OUT"
javac -cp "$CP" -d "$OUT" .maestro/scripts/Check.java
if [ "$#" -gt 0 ]; then FILES="$*"; else FILES=$(find .maestro/flows .maestro/subflows -name '*.yaml' | sort); fi
# shellcheck disable=SC2086
java -cp "$OUT:$CP" Check $FILES | grep -v '^OK' || true
# shellcheck disable=SC2086
java -cp "$OUT:$CP" Check $FILES >/dev/null
node .maestro/scripts/lint.mjs
echo "maestro flows: syntax and references OK"
