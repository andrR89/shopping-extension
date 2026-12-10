# Shopping Music Player

Versão 2.0.0. Reproduz as duas músicas originais enquanto a aba ativa estiver em uma loja reconhecida. A base local reúne 38.447 domínios de lojas, usando UT1, Shop List e um complemento brasileiro.

## Instalar ou atualizar localmente

Abra `chrome://extensions`, ative o modo do desenvolvedor e use **Carregar sem compactação** para selecionar a pasta `/home/andre/shopping-extension`, onde está o manifesto. Se essa pasta já estiver carregada, clique em **Recarregar** no cartão da extensão. Recarregue as abas abertas para remover o player injetado pela versão anterior. Desative cópias antigas carregadas de outras pastas para evitar áudio duplicado.

Requer Chrome/Chromium 116 ou posterior em desktop.

## Controles

- Ative ou desligue a música automática no painel.
- Escolha uma das duas faixas, ajuste o volume ou ouça uma amostra de oito segundos.
- Ao terminar uma faixa, a outra começa. O modo aleatório sorteia apenas a faixa inicial.
- Abra **Preferências e lojas** para consultar um domínio e controlar o indicador no ícone.
- A música pausa quando a aba ativa sai de uma loja. Fechar apenas o painel não interrompe a reprodução.
- Um único player atende todas as abas, mantendo a posição durante a navegação. Depois que o Chrome encerra o player inativo, a posição pode ser retomada por até 30 minutos na mesma sessão.
- Ativação, volume e preferências persistem via armazenamento sincronizado do Chrome.

## Dados e privacidade

A comparação de domínios e o áudio funcionam localmente. Não há analytics, anúncios ou envio de histórico para servidores. O Chrome pode sincronizar preferências quando a sincronização está habilitada na conta. A extensão usa `tabs` para consultar o endereço da aba ativa, `storage` para preferências e `offscreen` para o player único.

A lista não é uma garantia de cobertura completa, disponibilidade ou confiabilidade das lojas. Fontes e licenças ficam em [data/README.md](data/README.md). As músicas originais foram preservadas; os arquivos não contêm identificação verificada de artista ou licença de distribuição.

## Manutenção

```sh
npm test
npm run test:browser
python3 scripts/update-stores.py
npm run build
```

Os testes de navegador usam Chromium instalado e Node 22+, com perfil temporário e páginas simuladas, sem depender das lojas reais. O ZIP gerado em `dist/` inclui somente os arquivos necessários à extensão e as atribuições das listas.

A documentação em `docs/` descreve versões antigas. A arquitetura atual usa `background.js` para acompanhar a aba ativa, `player.html/js` para áudio e `popup.html/js/css` para controles. Não injeta scripts nas lojas.
