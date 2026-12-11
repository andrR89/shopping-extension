# Shopping Music Player

## Descrição em português

Uma trilha para suas compras online.

Shopping Music Player toca duas músicas locais quando a aba ativa do Chrome está em uma loja reconhecida. Escolha a faixa, ajuste o volume e acompanhe a reprodução em um painel com visual colorido.

- Reconhecimento local de mais de 38 mil domínios, com listas públicas UT1 e Shop List e complemento brasileiro.
- Duas faixas com alternância automática ao terminar.
- Player único para evitar músicas sobrepostas entre abas.
- Continuidade ao navegar entre lojas e pausa ao sair delas.
- Amostra de oito segundos e controle para desligar a reprodução automática.
- Preferências salvas e consulta de lojas por domínio.

Não há anúncios, links de afiliados ou envio do seu histórico de navegação a servidores. As preferências podem ser sincronizadas pelo Chrome conforme a configuração da sua conta.

A lista pode conter omissões ou classificações incorretas. A extensão identifica domínios e não verifica a segurança ou a confiabilidade das lojas. Disponível para Chrome no computador, versão 116 ou posterior. Interface em português do Brasil.

## Novidades da versão 2.0.0

Novo painel e ícone, base ampliada de lojas, reprodução centralizada, pausa ao sair de lojas, amostras de áudio e consulta de domínio.

## Finalidade única

Reproduzir e controlar músicas locais automaticamente enquanto a aba ativa do Chrome estiver em uma loja reconhecida.

## Justificativas das permissões

- tabs — consulta a URL da aba ativa para reconhecer o domínio da loja e iniciar ou pausar a música, sem registrar histórico ou ler o conteúdo da página.
- storage — guarda preferências de reprodução no armazenamento sincronizado e um checkpoint temporário de faixa e posição no armazenamento de sessão.
- offscreen — mantém um único documento de áudio para tocar as faixas locais continuamente entre páginas de lojas e evitar reprodução duplicada.
- Código remoto — não. Código, áudio, imagens e lista de domínios são incluídos no pacote.

## Práticas de dados

Declarar o processamento local de atividade de navegação para reconhecer a loja. A URL não é enviada nem salva. Preferências podem ser sincronizadas pelo Chrome. Não são coletados dados financeiros, autenticação, conteúdo de páginas, compras, comunicação pessoal ou saúde. A declaração final deve corresponder aos campos do painel e à política de privacidade.

Privacidade https://github.com/andrR89/shopping-extension/blob/main/PRIVACIDADE.md
Suporte https://github.com/andrR89/shopping-extension/issues
Site https://github.com/andrR89/shopping-extension

## Instruções de teste

Sem login. Abrir o painel e ouvir uma amostra. Visitar https://www.amazon.com.br/ ou https://www.mercadolivre.com.br/ para iniciar a reprodução. Alternar a faixa e mudar o volume. Ir para https://example.org/ para pausar. Reabrir o painel para verificar as preferências salvas. Durante a atualização de uma versão antiga, recarregar abas já abertas para remover o player antigo.

## Materiais e envio

- ZIP em dist/shopping-music-2.0.0.zip.
- Ícone em icons/icon128.png.
- Captura em loja/painel-1280x800.png.
- Imagem promocional em loja/promocional-440x280.png.
- Atualizar o item existente da loja, preservando seu ID.
- Confirmar a licença de distribuição das duas músicas antes da submissão.
