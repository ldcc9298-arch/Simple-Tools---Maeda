# Simple Tools

Três ferramentas do dia a dia (**temporizador**, **contador** e **organizador visual**) numa só app móvel, sem uma única palavra no ecrã. É um projeto académico que aplica as **10 Leis da Simplicidade de John Maeda** ao design de interação para dispositivos móveis.

> Unidade Curricular: Interação para Dispositivos Móveis · Desenvolvido em [p5.js](https://p5js.org)

![Wireframes](docs/wireframes/wireframes.png)

## Experimentar

- **App (telemóvel):** `https://ldcc9298-arch.github.io/Simple-Tools---Maeda/`
- Funciona em Chrome (Android) e Safari (iOS), em orientação vertical.

## Como se usa

Os mesmos quatro gestos servem nas três ferramentas:

| Gesto | Temporizador | Contador | Organizador |
|---|---|---|---|
| Tocar | Iniciar / pausar | +1 | Criar tarefa (botões) · concluir tarefa |
| Arrastar ↕ | Ajustar minutos | −1 | Mover tarefa |
| Deslizar ↔ | Mudar de ferramenta | Mudar de ferramenta | Mudar de ferramenta |
| Pressão longa | Reiniciar | Repor a 0 | Limpar tudo |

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
