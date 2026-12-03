# Registo de Decisões — Projeto IDM (Leis da Simplicidade de John Maeda)

Unidade Curricular: Interação para Dispositivos Móveis — Docente: António Coelho
Este registo alimenta o relatório (LaTeX) e a apresentação (PowerPoint).

| # | Data | Decisão | Motivo (palavras do autor / contexto) |
|---|------|---------|----------------------------------------|
| D01 | 2026-12-03 | O projeto deve ser simples e fácil de defender | Haverá defesa oral; quanto mais simples, mais fácil é defender |
| D02 | 2026-12-03 | Recorrer a IA no desenvolvimento | Recomendado pelo docente |
| D03 | 2026-12-03 | Tipo de projeto: app funcional minimalista (sugestão 3 da proposta) | Mais fácil de justificar e de defender |
| D04 | 2026-12-03 | Tema neutro, sem ligação pessoal (ex.: medicina) | Preferência do autor |
| D05 | 2026-12-03 | Desenvolver as três apps: temporizador, contador e organizador visual | O autor considera as três simples |
| D06 | 2026-12-03 | Aplicar e justificar 4 ou mais Leis da Simplicidade | Análise mais rica para o relatório e a defesa |
| D07 | 2026-12-03 | Desenvolvimento local; código no Git (GitHub) e publicação na web (Firebase se necessário) | Enriquecer o portfólio de desenvolvedor |
| D08 | 2026-12-03 | Interface sem texto: só números e formas | Reforça a Lei 1 (Reduzir); mencionar no relatório e no PowerPoint |
| D09 | 2026-12-03 | Apresentação em PowerPoint usada como meio de defesa, explicando as decisões tomadas | Pedido do autor |
| D10 | 2026-12-03 | Último diapositivo com QR code para instalar e testar a app | Permitir que o público experimente |
| D11 | 2026-12-03 | Relatório final em LaTeX | Regra definida pelo autor |
| D12 | 2026-12-03 | Clean code architecture; código em inglês; comentários em português de Portugal | Regra definida pelo autor |
| D13 | 2026-12-03 | Experiência prévia: algum JavaScript, nunca usou p5.js | Contexto para limitar a complexidade |
| D14 | 2026-12-03 | Prazo: 1 a 2 semanas | Contexto de planeamento |
| D15 | 2026-12-03 | Uma só app com 3 ecrãs (temporizador, contador, organizador), trocados por deslize horizontal, com indicador de 3 pontos e sem menu | Leis 2 (Organizar) e 4 (Aprender): os mesmos gestos nas três ferramentas |
| D16 | 2026-12-03 | Organizador: tarefas representadas por círculos coloridos, sem nome | Coerente com D08 (sem texto); limite assumido como argumento da Lei 9 (Falha) |
| D17 | 2026-12-03 | ~~Desenvolvimento e alojamento no p5.js Web Editor~~ (substitui o desenvolvimento local e o Firebase de D07) — **substituída por D50** | Escolha do autor; evita qualquer dúvida sobre "serviços externos" |
| D18 | 2026-12-03 | O QR code leva só ao link no browser (sem PWA) | Mais simples; não acrescenta ficheiros fora do p5.js |
| D19 | 2026-12-03 | No organizador, os 3 círculos que criam tarefas (pequeno/médio/grande, cada um com a sua cor) servem também de legenda da prioridade | Um elemento com duas funções e nada a mais no ecrã: Leis 1 (Reduzir) e 10 (O Único) |
| D20 | 2026-12-03 | Código também num repositório público no GitHub (README e diagramas); ~~a app e o QR usam o link do Web Editor~~ — **ver D51** | Portfólio de desenvolvedor |
| D21 | 2026-12-03 | Estado (contador, tarefas) guardado no localStorage do telemóvel | O organizador perderia as tarefas ao fechar a página; o localStorage não é base de dados nem serviço externo; serve a Lei 8 (Confiança) |
| D22 | 2026-12-03 | Aplicar as 10 Leis da Simplicidade; no PowerPoint, 1 diapositivo por lei com captura de ecrã da app como justificação | Proposta do autor |
| D23 | 2026-12-03 | Temporizador: arrastar na vertical define os minutos (1–60); tocar inicia ou pausa | Gesto único e consistente com a regra "arrastar = ajustar" (Lei 4) |
| D24 | 2026-12-03 | Aviso de fim do temporizador só visual (o ecrã pulsa) | Sem bibliotecas extra; coerente com a interface sem texto; funciona em Android e iPhone |
| D25 | 2026-12-03 | Contador: tocar = +1, arrastar = −1, pressão longa = 0 | Segue a regra de gestos comum às 3 ferramentas (Lei 4, Aprender) |
| D26 | 2026-12-03 | Só orientação vertical, layout responsivo (telemóvel e tablet) | Menos casos a testar; foco no uso em telemóvel |
| D27 | 2026-12-03 | Organizador: tocar numa tarefa conclui-a (desfaz-se em partículas); arrastar move-a; pressão longa no fundo limpa tudo | Segue a regra de gestos comum (Lei 4); a animação serve a Lei 7 (Emoção) |
| D28 | 2026-12-03 | Estilo visual claro: fundo creme, destaques em coral, âmbar e azul-petróleo | Calmo e legível ao sol; uma cor de destaque por ecrã (Lei 5, Diferenças) |
| D29 | 2026-12-03 | Nome da app: Simple Tools (usado no relatório, no PowerPoint, no GitHub e no título da página, nunca dentro da app) | Nome descritivo e claro para o portfólio |
| D30 | 2026-12-03 | Documentação em Markdown + Mermaid dentro do repositório, com os diagramas exportados como imagens para o LaTeX e o PowerPoint | Os diagramas aparecem diretamente no GitHub (portfólio) |
| D31 | 2026-12-03 | Limite de 12 tarefas no organizador; botões esbatidos quando cheio (RF21) | Evitar um ecrã sobrecarregado (Lei 1); limite visível em vez de texto de erro (proposta P01, validada pelo autor) |
| D32 | 2026-12-03 | Pressão longa com anel de progresso; soltar antes cancela (RF04) | Ações destrutivas nunca acidentais (Lei 8, Confiança) (proposta P02, validada pelo autor) |
| D33 | 2026-12-03 | Limiares de gestos: toque < 300 ms e < 10 px; pressão longa ≥ 700 ms; deslize > 60 px | Valores habituais em interfaces táteis; ajustáveis nos testes (proposta P03, validada pelo autor) |
| D34 | 2026-12-03 | No organizador, deslizar para mudar de ferramenta só a partir do fundo; sobre uma tarefa o gesto é sempre "mover" | Remove a ambiguidade entre mover tarefa e mudar de ecrã (proposta P04, validada pelo autor) |
| D35 | 2026-12-03 | Arrasto vertical ignorado com o temporizador a correr | Evitar alterar o tempo por acidente (Lei 8) (proposta P05, validada pelo autor) |
| D36 | 2026-12-03 | Scripts clássicos carregados pela ordem das camadas, sem módulos ES | Funciona sem configuração no p5.js Web Editor e mantém o modo global do p5.js (proposta P06, validada pelo autor) |
| D37 | 2026-12-03 | Tempo injetado no domínio (`now`), com `Date.now()` | Domínio independente do p5.js e testável; o temporizador sobrevive ao fecho da página (proposta P07, validada pelo autor) |
| D38 | 2026-12-03 | Âmbar ajustado para #E9A23B (em vez de um âmbar mais pálido) | Mais contraste sobre o fundo creme (proposta P08, validada pelo autor) |
| D39 | 2026-12-03 | Uma cor de destaque por ecrã: temporizador azul-petróleo, contador coral; o organizador usa as 3 cores, por codificarem prioridade | Lei 5 (Diferenças) (proposta P09, validada pelo autor) |

## Decisões de implementação (propostas no código, a validar pelo autor)

| # | Data | Decisão | Motivo |
|---|------|---------|--------|
| D40 | 2026-12-03 | p5.js 1.11.1 fixado no `index.html` (CDN jsDelivr) | O comportamento não muda com novas versões; a série 1.x é a da documentação e dos exemplos mais comuns |
| D41 | 2026-12-03 | No temporizador, a altura total do ecrã equivale a 60 minutos: a área colorida segue o dedo | Manipulação direta: o que o dedo faz é o que se vê (Leis 3 e 4) |
| D42 | 2026-12-03 | Símbolos ▶ (repouso) e ❚❚ (pausa) por baixo do número, semitransparentes | São formas, não texto; indicam o que um toque vai fazer (Lei 4) |
| D43 | 2026-12-03 | O número muda de cor na parte que fica sobre a área colorida | Mantém o contraste em qualquer duração (RNF08) |
| D44 | 2026-12-03 | Aviso de fim: o ecrã pulsa entre tons de azul-petróleo e um anel expande-se do centro | Ajuste após teste: com uma pulsação mais forte, o número "00:00" deixava de se ler |
| D45 | 2026-12-03 | Se o temporizador terminar noutro ecrã, o seu ponto no indicador pulsa | O aviso continua visível sem texto nem som (Lei 6, Contexto) |
| D46 | 2026-12-03 | Área de toque de pelo menos 44 px, mesmo nos círculos pequenos | RNF07; o botão de prioridade baixa seria difícil de acertar |
| D47 | 2026-12-03 | Duração inicial do temporizador: 5 minutos | Valor neutro para a primeira utilização |
| D48 | 2026-12-03 | Toques aceites assim que a transição entre ecrãs está quase terminada (< 8 px) | Ajuste após teste: o primeiro toque depois de deslizar era ignorado |
| D49 | 2026-12-03 | Testes automáticos: 20 testes unitários (Node) e um teste de fumo no browser | Demonstra a vantagem da clean architecture e dá segurança na defesa |

## Alteração de alojamento

| # | Data | Decisão | Motivo |
|---|------|---------|--------|
| D50 | 2026-12-03 | Alojamento no GitHub Pages em vez do p5.js Web Editor. A app continua a ser feita em p5.js (biblioteca carregada pelo `index.html`) | O Web Editor não permitiu criar subpastas nem ficheiros dentro de pastas, e a clean architecture usa várias pastas. O requisito "exclusivamente em p5.js" refere-se à biblioteca, não ao editor |
| D51 | 2026-12-03 | Código e app no mesmo repositório GitHub; o QR code leva ao endereço do GitHub Pages | Um só sítio para o portfólio e para a demonstração; o GitHub Pages serve ficheiros estáticos, sem base de dados nem serviços de dados (cumpre RNF06) |
| D52 | 2026-12-03 | Publicação a partir do ramo `main`, pasta raiz, com um ficheiro `.nojekyll` | O site é o próprio `index.html` da raiz; o `.nojekyll` faz o GitHub servir os ficheiros tal como estão, sem processamento |
