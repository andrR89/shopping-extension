# Fontes da lista de lojas

Base compilada em 10 de dezembro de 2026, com 38.447 domínios únicos.

- **UT1 / Université Toulouse Capitole**, categoria shopping. Fonte https://dsi.ut-capitole.fr/blacklists/download/shopping.tar.gz e apresentação https://dsi.ut-capitole.fr/blacklists/. Licença CC BY-SA 4.0, cópia em `licencas/UT1-CC-BY-SA-4.0.txt`.
- **Corbin Davenport / Shop List**. Fonte https://github.com/corbindavenport/shop-list e lista https://raw.githubusercontent.com/corbindavenport/shop-list/main/list.txt. Licença MIT, cópia em `licencas/shop-list-MIT.txt`.
- **Complemento brasileiro e internacional** em `lojas-br.txt`, mantido neste projeto.

As fontes foram combinadas, normalizadas para domínios ASCII em minúsculas e deduplicadas. A base combinada derivada é disponibilizada sob CC BY-SA 4.0, preservando a atribuição MIT da Shop List. A licença desta base não licencia os arquivos de áudio.

A lista serve apenas para reconhecer páginas de compras e iniciar a reprodução. Não bloqueia páginas, não atesta a segurança de uma loja e pode conter entradas desatualizadas ou classificações incorretas.

Execute `python3 scripts/update-stores.py` para baixar novas versões e reconstruir a base. Nenhuma lista remota é baixada durante o uso da extensão. O script registra data, contagens e hashes em `sources.json`.
