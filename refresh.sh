#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git clone -q --depth 1 https://github.com/kixkiz45/StrideFound-Demo.git "$tmp/stride"
git clone -q --depth 1 https://github.com/kixkiz45/Every-Stem-Teaches-Me-Demo.git "$tmp/garden"
cp "$tmp/stride/"{index.html,favicon.svg} stridefound-demo/
cp -R "$tmp/stride/assets/." stridefound-demo/assets/
cp "$tmp/garden/"{index.html,flowers.js,glasshouse.png} every-stem-teaches-me-demo/
