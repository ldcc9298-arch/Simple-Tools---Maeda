# Simple Tools — Arquitetura e Diagramas

> Versão 1.0 — 2026-12-03 · Complementa [`requirements.md`](requirements.md) e [`decisions.md`](decisions.md).
> Os diagramas estão em Mermaid (aparecem diretamente no GitHub) e exportados em `diagrams/svg` e `diagrams/png` para o relatório LaTeX e o PowerPoint (D30).

## 1. Diagrama de casos de uso

Todas as ações que alteram dados incluem "Guardar estado" (RF03, RF11, RF15, RF22).

```mermaid
flowchart LR
    U(["👤 Utilizador"])
    subgraph APP["Simple Tools"]
        UC0(["Mudar de ferramenta"])
        subgraph T["Temporizador"]
            UC1(["Definir duração"])
            UC2(["Iniciar / pausar"])
            UC3(["Dispensar aviso de fim"])
            UC4(["Reiniciar"])
        end
        subgraph C["Contador"]
            UC5(["Somar 1"])
            UC6(["Subtrair 1"])
            UC7(["Repor a zero"])
        end
        subgraph O["Organizador"]
            UC8(["Criar tarefa com prioridade"])
            UC9(["Concluir tarefa"])
            UC10(["Mover tarefa"])
            UC11(["Limpar todas as tarefas"])
        end
        UC12(["Guardar estado"])
    end
    U --- UC0
    U --- UC1 & UC2 & UC3 & UC4
    U --- UC5 & UC6 & UC7
    U --- UC8 & UC9 & UC10 & UC11
    UC0 & UC1 & UC2 & UC4 & UC5 & UC6 & UC7 & UC8 & UC9 & UC10 & UC11 -. "«include»" .-> UC12
```

## 2. Arquitetura em camadas (clean architecture)

**Regra de dependência:** o código só depende de camadas mais interiores. O domínio não sabe que existem o p5.js, o ecrã ou o `localStorage`. Por isso pode ser testado isoladamente, e pode trocar-se o p5.js ou a forma de guardar sem lhe mexer (D12, RNF10).

```mermaid
flowchart TB
    subgraph FW["① Frameworks e drivers (camada exterior)"]
        direction LR
        ROOT["sketch.js<br/>composition root:<br/>cria e liga os objetos"]
        P5["p5.js<br/>canvas · eventos de toque"]
        LS["localStorage<br/>do browser"]
    end
    subgraph ADP["② Adaptadores"]
        direction LR
        PRES["presentation/<br/>Screens · GestureRecognizer<br/>ScreenNavigator · Theme · efeitos"]
        INFRA["infrastructure/<br/>LocalStorageRepository"]
    end
    subgraph APPL["③ Aplicação"]
        AS["application/<br/>AppState<br/>StateRepository (contrato)"]
    end
    subgraph DOM["④ Domínio (núcleo, sem p5.js nem browser)"]
        D["domain/<br/>Timer · Counter · Task<br/>TaskBoard · Priority"]
    end

    FW == "depende de" ==> ADP
    ADP == "depende de" ==> APPL
    APPL == "depende de" ==> DOM
    INFRA -. "implementa" .-> AS

    classDef dom fill:#3D7A7A,color:#fff,stroke:#2B2B2B
    classDef app fill:#F2CC8F,color:#2B2B2B,stroke:#2B2B2B
    classDef adp fill:#E07A5F,color:#fff,stroke:#2B2B2B
    classDef fw fill:#FFFFFF,color:#2B2B2B,stroke:#2B2B2B
    class D dom
    class AS app
    class PRES,INFRA adp
    class ROOT,P5,LS fw
```

| Camada | Pasta | Responsabilidade | Pode usar p5.js? |
|---|---|---|---|
| Domínio | `src/domain/` | Regras das ferramentas: contar, temporizar, gerir tarefas | Não |
| Aplicação | `src/application/` | Junta as 3 ferramentas num estado único; define o contrato de persistência | Não |
| Adaptadores | `src/presentation/`, `src/infrastructure/` | Desenhar, interpretar gestos, guardar no `localStorage` | Só a apresentação |
| Exterior | `sketch.js` | Funções `setup`/`draw`/eventos do p5.js; cria e liga todos os objetos | Sim |

### Estrutura de ficheiros (repositório GitHub = site do GitHub Pages)

```
simple-tools/
├── index.html                  # carrega o p5.js (1.11.1, versão fixada) e os scripts pela ordem das camadas
├── style.css                   # remove margens e impede scroll/zoom do browser
├── sketch.js                   # composition root: setup(), draw(), eventos de toque e rato
├── src/
│   ├── domain/
│   │   ├── Priority.js         # enumeração HIGH / MEDIUM / LOW
│   │   ├── Timer.js            # máquina de estados do temporizador
│   │   ├── Counter.js
│   │   ├── Task.js
│   │   └── TaskBoard.js        # lista de tarefas com limite de 12
│   ├── application/
│   │   ├── AppState.js         # agrega Timer, Counter, TaskBoard e ecrã atual; (de)serialização
│   │   └── StateRepository.js  # contrato load()/save()
│   ├── infrastructure/
│   │   └── LocalStorageRepository.js
│   └── presentation/
│       ├── Theme.js            # cores, tamanhos por prioridade, área mínima de toque
│       ├── Layout.js           # medidas proporcionais ao ecrã (responsivo)
│       ├── GestureRecognizer.js
│       ├── ScreenNavigator.js
│       ├── PageIndicator.js
│       ├── LongPressRing.js
│       ├── effects/ParticleBurst.js
│       └── screens/
│           ├── Screen.js       # classe base abstrata
│           ├── TimerScreen.js
│           ├── CounterScreen.js
│           └── OrganizerScreen.js
├── tests/                      # testes automáticos (não são usados pela app)
│   ├── domain.test.js          # 14 testes do domínio, aplicação e infraestrutura
│   ├── gestures.test.js        # 6 testes do reconhecedor de gestos
│   └── browser/                # teste de fumo no Chromium com capturas
├── docs/
└── README.md
```

**Escolha técnica:** os ficheiros são carregados com `<script>` normais, pela ordem das camadas (domínio → aplicação → infraestrutura → apresentação → `sketch.js`), em vez de módulos ES. Funciona sem passo de compilação no GitHub Pages, abre-se até com duplo clique no `index.html` (sem servidor local) e mantém o modo global do p5.js (`setup`/`draw`), que é o que aparece na documentação oficial.

## 3. Diagrama de classes

```mermaid
classDiagram
    direction TB

    class Priority {
        <<enumeration>>
        HIGH
        MEDIUM
        LOW
    }
    class TimerState {
        <<enumeration>>
        IDLE
        RUNNING
        PAUSED
        FINISHED
    }
    class Timer {
        -durationMs : number
        -remainingMs : number
        -endAt : number
        -state : TimerState
        +setMinutes(minutes) boolean
        +toggle(now)
        +reset()
        +update(now) boolean
        +getRemainingMs(now) number
        +toJSON() object
        +fromJSON(data, now)$ Timer
    }
    class Counter {
        -value : number
        +increment()
        +decrement() boolean
        +reset()
        +getValue() number
    }
    class Task {
        +id : string
        +priority : Priority
        +x : number
        +y : number
        +moveTo(x, y)
    }
    class TaskBoard {
        -tasks : Task[]
        +MAX_TASKS = 12
        +add(priority, x, y) Task
        +complete(id) Task
        +move(id, x, y) boolean
        +bringToFront(id)
        +clear() Task[]
        +isFull() boolean
    }
    class AppState {
        +timer : Timer
        +counter : Counter
        +board : TaskBoard
        +currentScreen : number
        +toJSON() object
        +fromJSON(data, now)$ AppState
    }
    class StateRepository {
        <<interface>>
        +load() object
        +save(data)
    }
    class LocalStorageRepository {
        -key : string
        +load() object
        +save(data)
    }
    class Screen {
        <<abstract>>
        +update(deltaMs)
        +draw()
        +onTap(x, y)
        +onDragStart(x, y, axis)
        +onDrag(dx, dy, x, y)
        +onDragEnd(dx, dy)
        +onLongPress(x, y)
        +capturesDragAt(x, y) boolean
        +allowsLongPressAt(x, y) boolean
        #notifyChange()
    }
    class TimerScreen
    class CounterScreen
    class OrganizerScreen
    class ScreenNavigator {
        -screens : Screen[]
        -index : number
        -offset : number
        +handleTap(x, y)
        +handleDragStart(x, y, axis)
        +handleDrag(dx, dy, x, y)
        +handleDragEnd(dx, dy)
        +handleLongPress(x, y)
        +update(deltaMs)
        +draw()
    }
    class GestureRecognizer {
        +pointerDown(x, y, t)
        +pointerMove(x, y)
        +pointerUp(x, y, t)
        +update(t)
        +getLongPressProgress(t) number
    }
    class Layout {
        +unit : number
        +taskToPixels(nx, ny)
        +pixelsToTask(px, py)
        +hitRadius(r)$ number
    }
    class PageIndicator {
        +draw(...)$
    }
    class LongPressRing {
        +draw(...)$
    }
    class ParticleBurst {
        +spawn(x, y, color, radius)
        +update(deltaMs)
        +draw()
    }
    class Theme {
        <<constants>>
    }

    Timer --> TimerState
    Task --> Priority
    TaskBoard "1" *-- "0..12" Task
    AppState *-- Timer
    AppState *-- Counter
    AppState *-- TaskBoard
    StateRepository <|.. LocalStorageRepository
    Screen <|-- TimerScreen
    Screen <|-- CounterScreen
    Screen <|-- OrganizerScreen
    Screen ..> Layout
    TimerScreen --> Timer
    CounterScreen --> Counter
    OrganizerScreen --> TaskBoard
    OrganizerScreen *-- ParticleBurst
    ScreenNavigator o-- "3" Screen
    GestureRecognizer ..> ScreenNavigator : callbacks (sketch.js)
```

Padrões usados (úteis para a defesa):

| Padrão | Onde | Porquê |
|---|---|---|
| State (enumeração + transições) | `Timer` | As transições válidas ficam num só sítio (ver §4) |
| Repository | `StateRepository` / `LocalStorageRepository` | O domínio não sabe onde os dados ficam guardados |
| Template Method / polimorfismo | `Screen` e subclasses | O navegador trata os 3 ecrãs da mesma forma (Lei 2) |
| Observer (callback `onChange`) | Ecrãs → `sketch.js` | Guardar o estado sempre que algo muda, sem acoplar ecrãs ao armazenamento |
| Composition root | `sketch.js` | Um único sítio onde os objetos são criados e ligados |

**Tempo injetado:** os métodos do `Timer` recebem `now` (ms) em vez de chamarem `millis()` ou `Date.now()`. Assim o domínio fica independente do p5.js e o comportamento torna-se testável e determinístico. Usa-se `Date.now()` (e não `millis()`) para que o temporizador sobreviva ao fecho da página (RF11).

## 4. Diagrama de estados — Temporizador

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Idle : arrastar ↕ / setMinutes(1–60)
    Idle --> Running : tocar
    Running --> Paused : tocar
    Paused --> Running : tocar
    Running --> Finished : tempo restante = 0
    Finished --> Idle : tocar (dispensar aviso)
    Running --> Idle : pressão longa (reiniciar)
    Paused --> Idle : pressão longa (reiniciar)

    Idle : Idle (repouso)
    Idle : número "mm", área estática
    Running : Running (a contar)
    Running : "mm:ss", área desce
    Paused : Paused (em pausa)
    Paused : área estática, opacidade reduzida
    Finished : Finished (terminou)
    Finished : ecrã pulsa
```

## 5. Reconhecimento de gestos

Fluxo seguido pelo `GestureRecognizer` (limiares definidos em `requirements.md` §5):

```mermaid
flowchart TD
    A(["Dedo pousa"]) --> B["Guardar posição e instante"]
    B --> C{"Moveu mais de 10 px?"}
    C -- "Não" --> D{"Passaram 700 ms?"}
    D -- "Sim" --> LP["Pressão longa<br/>(anel completo)"]
    D -- "Não, dedo levantou" --> E{"Duração < 300 ms?"}
    E -- "Sim" --> TAP["Toque"]
    E -- "Não" --> NONE["Ignorar"]
    C -- "Sim" --> F{"Começou sobre uma tarefa?"}
    F -- "Sim" --> MOVE["Mover tarefa"]
    F -- "Não" --> G{"Eixo dominante"}
    G -- "Vertical" --> DRAG["Arrastar ↕<br/>(ajustar / −1)"]
    G -- "Horizontal" --> H{"Ao levantar: |dx| > 60 px?"}
    H -- "Sim" --> SW["Deslizar → mudar de ferramenta"]
    H -- "Não" --> BACK["Ecrã regressa à posição"]
```

## 6. Diagrama de sequência — Concluir uma tarefa

```mermaid
sequenceDiagram
    actor U as Utilizador
    participant P5 as p5.js (sketch.js)
    participant GR as GestureRecognizer
    participant NAV as ScreenNavigator
    participant OS as OrganizerScreen
    participant TB as TaskBoard
    participant FX as ParticleBurst
    participant REPO as LocalStorageRepository

    U->>P5: toca num círculo
    P5->>GR: pointerDown(x, y, t)
    U->>P5: levanta o dedo (< 300 ms)
    P5->>GR: pointerUp(x, y, t)
    GR->>NAV: tap(x, y)
    NAV->>OS: onTap(x, y)
    OS->>OS: hitTest(x, y) → tarefa
    OS->>TB: complete(id)
    OS->>FX: spawn(x, y, cor)
    OS-->>P5: onChange()
    P5->>REPO: save(appState.toJSON())
    loop cada frame (draw)
        P5->>NAV: draw()
        NAV->>OS: draw(layout)
        OS->>FX: update() e draw()
    end
```

## 7. Navegação entre ferramentas

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Ultima : abrir app
    Ultima : Última ferramenta usada
    Ultima --> Temporizador
    Ultima --> Contador
    Ultima --> Organizador
    Temporizador --> Contador : deslizar ←
    Contador --> Temporizador : deslizar →
    Contador --> Organizador : deslizar ←
    Organizador --> Contador : deslizar →
```

## 8. Publicação

```mermaid
flowchart LR
    DEV["💻 Computador do autor<br/>(edita e testa abrindo o index.html)"] -- "git push" --> GH["GitHub<br/>(repositório público:<br/>código + docs)"]
    GH -- "publicação automática<br/>(ramo main, pasta raiz)" --> GP["GitHub Pages<br/>https://utilizador.github.io/simple-tools/"]
    P5["CDN jsDelivr<br/>(biblioteca p5.js 1.11.1)"] -. "carregada pelo index.html" .-> PH
    GP -- "link" --> QR["QR code<br/>(último diapositivo)"]
    QR -- "câmara" --> PH["📱 Browser do telemóvel"]
    PH -- "guarda estado" --> LS[("localStorage<br/>(no próprio telemóvel)")]
```

## 9. Wireframes

Os wireframes de baixa fidelidade dos 3 ecrãs estão em [`wireframes/wireframes.svg`](wireframes/wireframes.svg).

![Wireframes](wireframes/wireframes.svg)

## 10. Testes

| Tipo | Ficheiro | O que verifica | Como correr |
|---|---|---|---|
| Unitários (domínio, aplicação, infraestrutura) | `tests/domain.test.js` | Estados do temporizador, limites do contador, limite de 12 tarefas, guardar/restaurar, dados corrompidos | `node --test tests/*.test.js` |
| Unitários (apresentação) | `tests/gestures.test.js` | Toque, pressão longa, bloqueio do eixo, segundo dedo ignorado | idem |
| Fumo (browser) | `tests/browser/run.js` | Percorre os 3 ecrãs no Chromium, simula gestos, verifica persistência e erros na consola | `node tests/browser/run.js` (requer Playwright) |

Os testes unitários só são possíveis porque o domínio não depende do p5.js (clean architecture). O teste de fumo usa um *shim* mínimo do p5.js (`tests/browser/p5-shim.js`) para correr sem internet; não faz parte da app.
