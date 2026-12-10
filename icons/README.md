# Identidade Shopping Music

Sacola de compras com nota musical, desenhada em SVG para continuar legível na barra do navegador. Fundo em degradê coral/tangerina, sacola creme, nota musical framboesa e brilho amarelo. A paleta acompanha o painel em tons quentes.

A fonte editável é `icon.svg`. Gere os tamanhos do Chrome com `rsvg-convert`.

```sh
for size in 16 32 48 128; do
  rsvg-convert -w "$size" -h "$size" icons/icon.svg -o "icons/icon${size}.png"
done
```
