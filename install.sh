#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
for file in manifest.json background.js settings.js stores.js player.html player.js popup.html popup.js popup.css audio/shop-1.mp3 audio/shop-2.mp3 data/lojas.json; do
  test -f "$file" || { echo "Arquivo ausente: $file"; exit 1; }
done
echo "Abra chrome://extensions, ative o modo desenvolvedor e carregue esta pasta:"
pwd
echo "Se já estiver instalada desta pasta, clique em Recarregar e recarregue as abas antigas."
