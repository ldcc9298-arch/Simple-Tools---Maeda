# Simple Tools

Três ferramentas do dia a dia (**temporizador**, **contador** e **organizador visual**) numa só app móvel, sem uma única palavra no ecrã. É um projeto académico que aplica as **10 Leis da Simplicidade de John Maeda** ao design de interação para dispositivos móveis.

> Unidade Curricular: Interação para Dispositivos Móveis · Desenvolvido em [p5.js](https://p5js.org)

![Wireframes](docs/wireframes/wireframes.png)

## Experimentar

- **App (telemóvel):** `https://UTILIZADOR.github.io/simple-tools/` _(substituir UTILIZADOR pelo nome de utilizador do GitHub)_
- Funciona em Chrome (Android) e Safari (iOS), em orientação vertical.

## Como se usa

Os mesmos quatro gestos servem nas três ferramentas:

| Gesto | Temporizador | Contador | Organizador |
|---|---|---|---|
| Tocar | Iniciar / pausar | +1 | Criar tarefa (botões) · concluir tarefa |
| Arrastar ↕ | Ajustar minutos | −1 | Mover tarefa |
| Deslizar ↔ | Mudar de ferramenta | Mudar de ferramenta | Mudar de ferramenta |
| Pressão longa | Reiniciar | Repor a 0 | Limpar tudo |

## Testar no computador

Basta abrir o `index.html` com duplo clique (é preciso internet, porque a biblioteca p5.js vem da CDN). O rato simula o dedo: clicar = tocar, arrastar = arrastar, manter premido = pressão longa.

## Publicar no GitHub Pages

1. Criar um repositório **público** chamado `simple-tools` no GitHub.
2. Enviar os ficheiros, de uma de duas formas:
   - **Pelo site:** *Add file → Upload files* e arrastar o conteúdo da pasta do projeto (as subpastas são mantidas).
   - **Pela linha de comandos:**
     ```bash
     git init
     git add .
     git commit -m "Simple Tools: primeira versão"
     git branch -M main
     git remote add origin https://github.com/UTILIZADOR/simple-tools.git
     git push -u origin main
     ```
3. No repositório: *Settings → Pages → Build and deployment*. Em *Source* escolher **Deploy from a branch**, depois o ramo **main** e a pasta **/ (root)**, e carregar em **Save**.
4. Em 1 a 2 minutos a app fica disponível em `https://UTILIZADOR.github.io/simple-tools/`. É este o endereço do QR code.

Cada `git push` (ou novo upload) para o ramo `main` atualiza o site automaticamente.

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
