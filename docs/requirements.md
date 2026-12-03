# Simple Tools — Levantamento de Requisitos

> Unidade Curricular: Interação para Dispositivos Móveis
> Tema: As Leis da Simplicidade de John Maeda aplicadas ao Design de Interação para Dispositivos Móveis
> Versão 1.0 — 2026-12-03

Todas as decisões referidas como `Dxx` estão registadas, com o respetivo motivo, em [`decisions.md`](decisions.md).

---

## 1. Visão geral

**Simple Tools** é uma aplicação web para telemóvel, desenvolvida em p5.js, que reúne três ferramentas do dia a dia (temporizador, contador e organizador visual de tarefas) num só sítio. A interface não tem texto: usa apenas números e formas. A app pretende demonstrar, de forma prática, as 10 Leis da Simplicidade de John Maeda (D05, D08, D15, D22).

| Ecrã | Ferramenta | Ideia central |
|---|---|---|
| 1 | Temporizador | Arrastar o dedo para cima "enche" o ecrã de tempo; tocar põe-no a correr |
| 2 | Contador | Um número grande; cada toque soma um |
| 3 | Organizador | Cada tarefa é um círculo; o tamanho e a cor indicam a prioridade |

## 2. Atores

| Ator | Descrição |
|---|---|
| Utilizador | Pessoa que usa a app no browser do telemóvel ou do tablet, apenas por toque |

Não há autenticação, servidor nem outros atores.

## 3. Requisitos funcionais

### 3.1 Navegação (transversal)

| ID | Requisito | Decisão |
|---|---|---|
| RF01 | Deslizar horizontalmente muda de ferramenta (Temporizador ⇄ Contador ⇄ Organizador). Não há volta circular: nas extremidades, o ecrã "resiste" e regressa | D15 |
| RF02 | Um indicador de 3 pontos, na margem inferior, mostra a ferramenta ativa | D15 |
| RF03 | A app reabre na última ferramenta usada | D21 |
| RF04 | Durante uma pressão longa, um anel preenche-se à volta do dedo. Se o dedo sair antes do fim, a ação é cancelada | D25, D27 |

### 3.2 Temporizador

| ID | Requisito | Decisão |
|---|---|---|
| RF05 | Em repouso, arrastar na vertical define a duração: para cima soma e para baixo tira, de 1 a 60 minutos, em passos de 1 minuto | D23 |
| RF06 | Tocar inicia o temporizador; voltar a tocar pausa-o ou retoma-o | D23 |
| RF07 | Uma área colorida, a subir desde a base do ecrã, mostra o tempo (altura = tempo ÷ 60 min) e desce à medida que o tempo passa | D23 |
| RF08 | O número grande mostra `mm` em repouso e `mm:ss` durante a contagem | D08 |
| RF09 | No fim, o ecrã pulsa (aviso só visual) até haver um toque, que o devolve ao repouso | D24 |
| RF10 | Uma pressão longa reinicia o temporizador (volta ao repouso com a última duração definida) | D25 |
| RF11 | Se a página for fechada com o temporizador a correr, ao reabrir este continua com o tempo correto (ou mostra o fim, se já terminou) | D21 |

### 3.3 Contador

| ID | Requisito | Decisão |
|---|---|---|
| RF12 | Tocar em qualquer ponto soma 1, com uma pequena onda visual no local do toque | D25 |
| RF13 | Arrastar na vertical (acima do limiar) tira 1, uma vez por gesto, sem descer abaixo de 0 | D25 |
| RF14 | Uma pressão longa repõe o valor a 0 | D25 |
| RF15 | O valor fica guardado entre sessões | D21 |

### 3.4 Organizador

| ID | Requisito | Decisão |
|---|---|---|
| RF16 | Três botões circulares na base (grande/coral = alta, médio/âmbar = média, pequeno/azul-petróleo = baixa) criam uma tarefa com essa prioridade. Os botões servem também de legenda | D16, D19 |
| RF17 | Uma nova tarefa aparece numa posição livre da área de tarefas, com uma animação curta de entrada | D16 |
| RF18 | Tocar numa tarefa conclui-a: esta desfaz-se em partículas e desaparece | D27 |
| RF19 | Arrastar uma tarefa muda-a de posição dentro da área de tarefas | D27 |
| RF20 | Uma pressão longa no fundo (fora das tarefas e dos botões) remove todas as tarefas | D27 |
| RF21 | Há um máximo de 12 tarefas; quando se atinge esse limite, os botões ficam esbatidos e deixam de responder | D01 |
| RF22 | As tarefas (prioridade e posição) ficam guardadas entre sessões | D21 |

## 4. Requisitos não funcionais

| ID | Categoria | Requisito | Origem |
|---|---|---|---|
| RNF01 | Tecnologia | Desenvolvida exclusivamente em p5.js, com a versão da biblioteca fixada no `index.html` | Proposta |
| RNF02 | Plataforma | Corre no browser móvel (Chrome Android e Safari iOS) e no browser do computador (com rato) | Proposta, D50 |
| RNF03 | Interação | Uso apenas por toque, sem sensores (acelerómetro, câmara, microfone) nem dispositivos adicionais | Proposta |
| RNF04 | Layout | Responsivo e só em orientação vertical; dimensões calculadas em proporção ao ecrã, nunca em píxeis fixos | Proposta, D26 |
| RNF05 | Interface | Nenhum texto na app: apenas números e formas | D08 |
| RNF06 | Dados | Sem bases de dados nem serviços externos; persistência apenas no `localStorage` do próprio dispositivo | Proposta, D21 |
| RNF07 | Usabilidade | Alvos de toque com pelo menos 44 × 44 pt, a medida mínima recomendada pela Apple | Boas práticas |
| RNF08 | Acessibilidade | Contraste suficiente entre o número e o fundo (meta: 4,5:1); a prioridade é codificada por tamanho **e** cor, não só por cor | Boas práticas |
| RNF09 | Desempenho | Animação fluida (meta: 60 fps num telemóvel recente) | Boas práticas |
| RNF10 | Código | Clean architecture; identificadores em inglês; comentários em português de Portugal | D12 |
| RNF11 | Publicação | App alojada no GitHub Pages (site estático, sem servidor próprio), acessível por QR code; código no mesmo repositório público | D18, D50, D51 |
| RNF12 | Estilo | Fundo creme, uma cor de destaque por ecrã (coral, âmbar, azul-petróleo) | D28 |

## 5. Mapa de gestos (regra comum às 3 ferramentas)

A mesma regra de gestos aplica-se em todo o lado (Lei 4, Aprender):

| Gesto | Reconhecimento | Temporizador | Contador | Organizador |
|---|---|---|---|---|
| **Tocar** | movimento < 10 px e duração < 300 ms | Iniciar / pausar / dispensar o aviso | +1 | Botão: criar tarefa · Tarefa: concluir |
| **Arrastar na vertical** | \|dy\| > 10 px e \|dy\| > \|dx\| | Ajustar minutos (em repouso) | −1 | Tarefa: mover (em qualquer direção) |
| **Deslizar na horizontal** | \|dx\| > 60 px e \|dx\| > 1,5·\|dy\| | Mudar de ferramenta | Mudar de ferramenta | Mudar de ferramenta (só se começar no fundo) |
| **Pressão longa** | ≥ 700 ms com movimento < 10 px | Reiniciar | Repor a 0 | No fundo: limpar tudo |

Regras de desambiguação:

1. A direção decide-se logo que o dedo se desloca mais de 10 px: o primeiro eixo dominante "fica preso" até ao fim do gesto.
2. No organizador, um gesto que começa **sobre uma tarefa** é sempre "mover tarefa", seja qual for a direção. Deslizar para mudar de ferramenta só é possível a partir do fundo.
3. No temporizador a correr, o arrasto vertical é ignorado, para não alterar o tempo por acidente (Lei 8).

## 6. Rastreabilidade: Leis de Maeda → requisitos

| Lei | Princípio (resumo) | Concretização na app | Requisitos |
|---|---|---|---|
| 1. Reduzir | Simplificar através de uma redução ponderada | Sem texto, sem menus, sem definições | RNF05, RF02 |
| 2. Organizar | A organização faz com que muitas coisas pareçam poucas | 3 ferramentas numa só app, com a mesma estrutura de ecrã | RF01, RF02 |
| 3. Tempo | Poupar tempo sente-se como simplicidade | Cada ação é um só gesto; reabre na última ferramenta | RF03, RF05, RF06, RF12 |
| 4. Aprender | O conhecimento torna tudo mais simples | Os mesmos 4 gestos nas 3 ferramentas | §5 |
| 5. Diferenças | Simplicidade e complexidade precisam uma da outra | Fundo neutro e uma única cor de destaque por ecrã | RNF12, RF07 |
| 6. Contexto | O que está na periferia não é periférico | Espaço vazio e indicador discreto de 3 pontos na margem | RF02 |
| 7. Emoção | Mais emoção é melhor do que menos | Área do temporizador que "esvazia", ondas de toque, partículas ao concluir | RF07, RF12, RF18 |
| 8. Confiança | Na simplicidade confiamos | Estado guardado; ações destrutivas só com pressão longa e anel de progresso; temporizador sobrevive ao fecho da página | RF04, RF11, RF15, RF22 |
| 9. Falha | Há coisas que nunca podem ser simples | Tarefas sem nome: um limite assumido e explicado | RF16 |
| 10. O Único | Retirar o óbvio e acrescentar o significativo | Os botões de criar tarefa são também a legenda das prioridades | RF16 |

> Nota: no relatório, os princípios devem ser citados a partir de *The Laws of Simplicity* (Maeda, 2006), com a referência bibliográfica.

## 7. Fora do âmbito

- Nomes ou descrições de tarefas (D08, D16)
- Som e vibração (D24)
- Orientação horizontal (D26)
- Instalação como PWA (D18)
- Contas de utilizador, sincronização ou qualquer servidor (Proposta)
