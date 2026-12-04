#!/usr/bin/env bash
# Serverni yangi joylash tartibiga o'tkazish (bir marta, sudo bilan). Qayta ishga tushirsa xavfsiz.
#   sudo bash server-setup.sh            o'rnatish
#   sudo bash server-setup.sh qaytar     avvalgi tartibga qaytarish
#
# Nima qiladi:
#   1. /srv/onecoder-site: hozirgi saytning nusxasi birinchi "release" bo'ladi (sayt ko'rinishi o'zgarmaydi)
#   2. /usr/local/bin/onecoder-deploy yangilanadi
#   3. nginx'da faqat onecoder.uz qismi yangilanadi (snippets/onecoder-site.conf)
# Har qadam tekshiriladi, xato bo'lsa eski fayllar o'zi qaytadi. CRM va boshqa saytlarga tegmaydi.
set -euo pipefail

[[ $EUID -eq 0 ]] || { echo "sudo bilan ishga tushiring"; exit 1; }
OWNER="${SUDO_USER:?sudo orqali ishga tushiring}"
HERE="$(cd "$(dirname "$0")" && pwd)"
OLD_SITE=/var/www/onecoder.uz
BASE=/srv/onecoder-site
SNIPPET=/etc/nginx/snippets/onecoder-site.conf
BIN=/usr/local/bin/onecoder-deploy
SAVE=/root/onecoder-eski

code() { curl -s -o /dev/null -w '%{http_code}' --max-time 10 -H 'Host: onecoder.uz' "http://127.0.0.1$1"; }
page() { curl -s --max-time 10 -H 'Host: onecoder.uz' http://127.0.0.1/ | sha256sum; }
restore() {
  cp -p "$SAVE/onecoder-site.conf" "$SNIPPET"
  cp -p "$SAVE/onecoder-deploy" "$BIN"
  nginx -t 2>/dev/null && systemctl reload nginx
}

if [[ "${1:-}" == qaytar ]]; then
  [[ -f "$SAVE/onecoder-site.conf" ]] || { echo "❌ Saqlangan eski sozlama yo'q"; exit 1; }
  restore
  echo "↩️  Avvalgi tartib qaytarildi, sayt: $(code /)"
  exit 0
fi

for f in "$HERE/onecoder-deploy" "$HERE/onecoder-site.conf" "$SNIPPET" "$BIN" "$OLD_SITE/index.html"; do
  [[ -f "$f" ]] || { echo "❌ $f topilmadi"; exit 1; }
done
[[ "$(code /)" == 200 ]] || { echo "❌ Sayt hozir ham 200 qaytarmayapti, avval shuni tuzatish kerak"; exit 1; }
BEFORE="$(page)"

echo "▶ 1. $BASE"
install -d -o "$OWNER" -g "$OWNER" -m 755 "$BASE" "$BASE/releases"
if [[ ! -L "$BASE/current" ]]; then
  FIRST="$(date +%Y%m%d-%H%M%S)"
  install -d -m 755 "$BASE/releases/$FIRST"
  cp -r "$OLD_SITE"/{index.html,style.css,script.js,images} "$BASE/releases/$FIRST/"
  chmod -R u=rwX,go=rX "$BASE/releases/$FIRST"
  ln -s "releases/$FIRST" "$BASE/current"
  chown -R -h "$OWNER:$OWNER" "$BASE"
  echo "   hozirgi sayt saqlandi: $FIRST"
fi

# Asl fayllar faqat birinchi marta saqlanadi: qayta ishga tushirilsa, ustidan yozilmaydi
install -d -m 700 "$SAVE"
[[ -f "$SAVE/onecoder-site.conf" ]] || cp -p "$SNIPPET" "$SAVE/"
[[ -f "$SAVE/onecoder-deploy" ]] || cp -p "$BIN" "$SAVE/"
trap 'echo "❌ Xato: eski sozlama qaytarildi"; restore' ERR

echo "▶ 2. nginx va joylash skripti"
install -m 644 "$HERE/onecoder-site.conf" "$SNIPPET"
install -m 755 "$HERE/onecoder-deploy" "$BIN"
nginx -t
systemctl reload nginx
sleep 1

echo "▶ 3. Tekshiruv"
[[ "$(code /)" == 200 ]]
[[ "$(code /script.js)" == 200 ]]
[[ "$(code /images/og-image.png)" == 200 ]]
for p in /CLAUDE.md /.git/HEAD /deploy/server-setup.sh /releases/; do [[ "$(code "$p")" == 404 ]]; done
# Birinchi o'rnatishda sahifa harfma-harf avvalgidek bo'lsin
[[ "$(page)" == "$BEFORE" ]]
sudo -u "$OWNER" env SSH_ORIGINAL_COMMAND=holat "$BIN"
trap - ERR
echo "✅ Tayyor. Sayt ko'rinishi o'zgarmadi, yangi tartib ishga tushdi"
