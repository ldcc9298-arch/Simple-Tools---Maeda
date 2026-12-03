# Simple Tools

Três ferramentas do dia a dia (**temporizador**, **contador** e **organizador visual**) numa só app móvel, sem uma única palavra no ecrã. É um projeto académico que aplica as **10 Leis da Simplicidade de John Maeda** ao design de interação para dispositivos móveis.

> Unidade Curricular: Interação para Dispositivos Móveis · Desenvolvido em [p5.js](https://p5js.org)

![Wireframes](docs/wireframes/wireframes.png)

## Experimentar

- **App (telemóvel):** _link do p5.js Web Editor — a preencher_
- Funciona em Chrome (Android) e Safari (iOS), em orientação vertical.

## Como se usa

Os mesmos quatro gestos servem nas três ferramentas:

| Gesto | Temporizador | Contador | Organizador |
|---|---|---|---|
| Tocar | Iniciar / pausar | +1 | Criar tarefa (botões) · concluir tarefa |
| Arrastar ↕ | Ajustar minutos | −1 | Mover tarefa |
| Deslizar ↔ | Mudar de ferramenta | Mudar de ferramenta | Mudar de ferramenta |
| Pressão longa | Reiniciar | Repor a 0 | Limpar tudo |

## Publicar no p5.js Web Editor

1. Entrar em [editor.p5js.org](https://editor.p5js.org) e criar um sketch novo com o nome **Simple Tools**.
2. Substituir o conteúdo de `index.html`, `style.css` e `sketch.js` pelos deste repositório.
3. No painel de ficheiros (seta `>` à esquerda), criar a pasta `src` e, dentro dela, as subpastas `domain`, `application`, `infrastructure` e `presentation` (com `effects` e `screens` dentro desta), e carregar os ficheiros `.js` para as pastas correspondentes (**Upload file**).
4. Carregar em ▶ para testar no computador (o rato simula o dedo).
5. **File → Share → Fullscreen**: este é o link para o telemóvel e para o QR code.

As pastas `tests/` e `docs/` não são necessárias no Web Editor.

## Testes

```bash
node --test tests/*.test.js     # 20 testes unitários (domínio, persistência, gestos)
node tests/browser/run.js       # teste de fumo no Chromium (requer Playwright)
```

## Arquitetura

Clean architecture em quatro camadas (domínio → aplicação → adaptadores → p5.js). O domínio não depende do p5.js nem do browser. O código está em inglês e os comentários em português de Portugal.

## Documentação

| Documento | Conteúdo |
|---|---|
| [`docs/requirements.md`](docs/requirements.md) | Requisitos funcionais e não funcionais, mapa de gestos, rastreabilidade com as Leis de Maeda |
| [`docs/architecture.md`](docs/architecture.md) | Diagramas UML (casos de uso, classes, estados, sequência), camadas e estrutura de ficheiros |
| [`docs/decisions.md`](docs/decisions.md) | Registo de todas as decisões de projeto e respetivos motivos |

## Referência

Maeda, J. (2006). *The Laws of Simplicity*. MIT Press.
