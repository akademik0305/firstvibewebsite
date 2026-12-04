#!/usr/bin/env bash
# onecoder-deploy ni vaqtinchalik papkada sinaydi (avval npm run build): deploy/test.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export ONECODER_SITE="$(mktemp -d)"
trap 'rm -rf "$ONECODER_SITE" "$WORK"' EXIT
WORK="$(mktemp -d)"
mkdir "$ONECODER_SITE/releases"
run() { SSH_ORIGINAL_COMMAND="${1:-}" deploy/onecoder-deploy; }
now() { basename "$(readlink "$ONECODER_SITE/current")"; }
fails() { if "$@" > "$WORK/log" 2>&1; then echo "❌ xato berishi kerak edi: $*"; exit 1; fi; }
ok() { echo "✓ $1"; }

tar -cz -C dist . > "$WORK/a.tgz"
run < "$WORK/a.tgz" > /dev/null; first="$(now)"
[[ -s "$ONECODER_SITE/current/ru/index.html" ]]; ok "birinchi joylash"

cp -r dist "$WORK/b"; echo '<!-- 2 -->' >> "$WORK/b/index.html"; rm "$WORK"/b/assets/scene-*.js; echo 'export {}' > "$WORK/b/assets/scene-YANGI.js"
sleep 1; tar -cz -C "$WORK/b" . | run > /dev/null; second="$(now)"
[[ "$first" != "$second" ]] && grep -q '<!-- 2 -->' "$ONECODER_SITE/current/index.html"; ok "ikkinchi joylash"
ls "$ONECODER_SITE"/current/assets/scene-*.js | grep -qv YANGI; ok "eski /assets fayllari saqlandi"

run qaytar < /dev/null > /dev/null; [[ "$(now)" == "$first" ]]; ok "oldingi nusxaga qaytish"
fails run qaytar < /dev/null; ok "undan oldingisi yo'q bo'lsa, xato"
[[ "$(run holat < /dev/null | grep -c hozirgi)" == 1 ]]; ok "holat"

before="$(now)"
fails run < /dev/null; ok "bo'sh yuborilsa rad"
rm "$WORK/b/ru/index.html"; tar -cz -C "$WORK/b" . > "$WORK/c.tgz"; fails run < "$WORK/c.tgz"; ok "ruscha sahifasiz rad"
cp -r dist "$WORK/d"; rm "$WORK"/d/assets/main-*.css; tar -cz -C "$WORK/d" . > "$WORK/d.tgz"; fails run < "$WORK/d.tgz"; ok "asset yetishmasa rad"
cp -r dist "$WORK/e"; ln -s /etc/passwd "$WORK/e/x"; tar -cz -C "$WORK/e" . > "$WORK/e.tgz"; fails run < "$WORK/e.tgz"; ok "havolali arxiv rad"
fails run 'rm -rf /' < /dev/null; ok "begona buyruq rad"
[[ "$(now)" == "$before" ]] && [[ -z "$(find "$ONECODER_SITE" -maxdepth 1 -name '.upload.*')" ]]; ok "xatolardan keyin sayt o'zgarmadi"

for _ in 1 2 3 4 5 6; do sleep 1; run < "$WORK/a.tgz" > /dev/null; done
[[ "$(ls "$ONECODER_SITE/releases" | wc -l)" == 5 ]]; ok "faqat oxirgi 5 nusxa qoladi"
echo "Hammasi joyida"
