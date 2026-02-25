# Guida Completa Comandi Claude Code

Tutti i comandi si attivano digitando `/nome-comando` nella chat di Claude Code.

---

## 1. Pianificazione e Workflow

### `/plan`
**Sintassi:** `/plan descrizione del task`
**Cosa fa:** Crea un piano di implementazione dettagliato PRIMA di scrivere codice. Analizza i requisiti, li scompone in fasi con step specifici, identifica dipendenze tra componenti, valuta rischi e blocchi, e stima la complessita'.
**Esempio:** `/plan Aggiungi sistema di notifiche real-time`

### `/orchestrate`
**Sintassi:** `/orchestrate tipo descrizione`
**Cosa fa:** Esegue workflow sequenziali di piu' agenti per task complessi. Ogni agente produce un documento di handoff passato al successivo.
**Tipi disponibili:**
- `feature` - planner -> tdd-guide -> code-reviewer -> security-reviewer
- `bugfix` - planner -> tdd-guide -> code-reviewer
- `refactor` - architect -> code-reviewer -> tdd-guide
- `security` - security-reviewer -> code-reviewer -> architect
- `custom agente1,agente2 descrizione` - sequenza personalizzata
**Esempio:** `/orchestrate feature Implementa autenticazione OAuth2`

### `/checkpoint`
**Sintassi:** `/checkpoint azione nome`
**Cosa fa:** Crea o verifica checkpoint del progresso.
**Azioni:**
- `create <nome>` - Crea un checkpoint
- `verify <nome>` - Confronta stato attuale con un checkpoint
- `list` - Mostra tutti i checkpoint
- `clear` - Rimuove vecchi checkpoint (tiene gli ultimi 5)
**Esempio:** `/checkpoint create pre-refactor`

---

## 2. Team e Multi-Agente

### `/team-spawn`
**Sintassi:** `/team-spawn <preset|custom> [--name team] [--members N] [--delegate]`
**Cosa fa:** Crea un team di agenti multipli con preset predefiniti o composizione personalizzata.
**Preset:** `review`, `debug`, `feature`
**Esempio:** `/team-spawn review --name code-review-2025`

### `/team-feature`
**Sintassi:** `/team-feature "descrizione" [--team-size N] [--branch feature/nome] [--plan-first]`
**Cosa fa:** Orchestr sviluppo feature parallelo con piu' agenti, ognuno con ownership su file specifici.
**Esempio:** `/team-feature "Autenticazione utente" --team-size 3 --plan-first`

### `/team-debug`
**Sintassi:** `/team-debug "errore" [--hypotheses N] [--scope files|module|project]`
**Cosa fa:** Debug con metodologia ACH (Analysis of Competing Hypotheses) - lancia investigatori paralleli su ipotesi diverse.
**Esempio:** `/team-debug "Database timeout error" --hypotheses 4 --scope project`

### `/team-review`
**Sintassi:** `/team-review <target> [--reviewers security,performance,architecture] [--base-branch main]`
**Cosa fa:** Code review multi-dimensionale con reviewer specializzati paralleli (sicurezza, performance, architettura, testing).
**Esempio:** `/team-review main...HEAD --reviewers security,performance,testing`

### `/team-delegate`
**Sintassi:** `/team-delegate [team] [--assign id=name] [--message name 'testo'] [--rebalance]`
**Cosa fa:** Gestisce assegnazioni task e bilanciamento carico di lavoro del team.
**Esempio:** `/team-delegate myteam --rebalance`

### `/team-status`
**Sintassi:** `/team-status [team] [--tasks] [--members] [--json]`
**Cosa fa:** Mostra stato membri del team, task e progresso.
**Esempio:** `/team-status feature-team --json`

### `/team-shutdown`
**Sintassi:** `/team-shutdown [team] [--force] [--keep-tasks]`
**Cosa fa:** Termina un team di agenti in modo pulito, raccoglie risultati finali.
**Esempio:** `/team-shutdown feature-team --force`

---

## 3. Multi-Model Collaboration

### `/multi-workflow`
**Sintassi:** `/multi-workflow descrizione del task`
**Cosa fa:** Workflow completo di sviluppo collaborativo multi-modello con routing intelligente. 6 fasi con quality gate: Research, Ideation, Planning, Implementation, Optimization, Review.
**Esempio:** `/multi-workflow implementa feature di ricerca con caching`

### `/multi-plan`
**Sintassi:** `/multi-plan descrizione`
**Cosa fa:** Pianificazione collaborativa multi-modello. Analisi parallela, cross-validazione, e sintesi di un piano finale. NON modifica codice. Salva il piano in `.claude/plan/`.
**Esempio:** `/multi-plan riprogetta il sistema di pagamenti`

### `/multi-execute`
**Sintassi:** `/multi-execute percorso-piano o descrizione`
**Cosa fa:** Prende un piano (da `/multi-plan`) e lo implementa. Smista i task al modello appropriato, poi esegue audit di sicurezza e accessibilita'.
**Esempio:** `/multi-execute .claude/plan/feature-pagamenti.md`

### `/multi-backend`
**Sintassi:** `/multi-backend descrizione task backend`
**Cosa fa:** Workflow backend: 6 fasi (Research, Ideation, Plan, Execute, Optimize, Review). Per API, database, autenticazione, logica server.
**Esempio:** `/multi-backend implementa API di autenticazione utente`

### `/multi-frontend`
**Sintassi:** `/multi-frontend descrizione task frontend`
**Cosa fa:** Workflow frontend: 6 fasi focalizzate su UI/UX, componenti, layout responsivo, animazioni, stili.
**Esempio:** `/multi-frontend ridisegna il layout della dashboard`

---

## 4. Qualita' del Codice

### `/code-review`
**Sintassi:** `/code-review`
**Cosa fa:** Review completa di sicurezza e qualita' sulle modifiche non committate. Controlla: credenziali hardcoded, SQL injection, XSS, input validation, funzioni troppo lunghe, nesting profondo. Genera report CRITICAL/HIGH/MEDIUM/LOW.

### `/full-review`
**Sintassi:** `/full-review "target" [--security-focus] [--performance-critical] [--strict-mode]`
**Cosa fa:** Review multi-dimensionale approfondita in 5 fasi con agenti specializzati paralleli. Copre sicurezza, performance, architettura, testing e accessibilita'.
**Esempio:** `/full-review src/auth --security-focus --strict-mode`

### `/ai-review`
**Sintassi:** `/ai-review`
**Cosa fa:** Review del codice potenziata da AI, specializzata nell'analisi automatica di pattern, vulnerabilita' e best practice.

### `/multi-agent-review`
**Sintassi:** `/multi-agent-review`
**Cosa fa:** Orchestra review parallele con agenti multipli, ognuno specializzato in una dimensione (sicurezza, performance, architettura).

### `/verify`
**Sintassi:** `/verify [modalita']`
**Cosa fa:** Verifica completa del codebase: build, type check, lint, test suite, git status. Produce un report PASS/FAIL.
**Modalita':**
- `quick` - Solo build + types
- `full` - Tutti i check (default)
- `pre-commit` - Check per commit
- `pre-pr` - Check completi + security scan
**Esempio:** `/verify pre-pr`

### `/build-fix`
**Sintassi:** `/build-fix`
**Cosa fa:** Rileva il build system, esegue la build, raggruppa gli errori per file, e li corregge uno alla volta in loop finche' non compila.

### `/refactor-clean`
**Sintassi:** `/refactor-clean`
**Cosa fa:** Identifica e rimuove codice morto (knip, depcheck, ts-prune, vulture). Categorizza in SAFE/CAUTION/DANGER. Consolida funzioni duplicate.

### `/tech-debt`
**Sintassi:** `/tech-debt`
**Cosa fa:** Identifica e prioritizza il debito tecnico con analisi ROI. Genera una roadmap di interventi ordinata per impatto.

---

## 5. Test-Driven Development

### `/tdd`
**Sintassi:** `/tdd descrizione funzione/feature`
**Cosa fa:** Impone la metodologia TDD: scaffold interfacce -> test che falliscono (RED) -> implementazione minima (GREEN) -> refactor. Target copertura 80%+.
**Esempio:** `/tdd Funzione per calcolare il punteggio di liquidita'`

### `/tdd-cycle`
**Sintassi:** `/tdd-cycle "feature" [--incremental|--suite] [--coverage 80]`
**Cosa fa:** Ciclo TDD completo red-green-refactor con quality gate rigorosi.
**Esempio:** `/tdd-cycle "Payment service" --suite --coverage 85`

### `/tdd-red`
**Sintassi:** `/tdd-red "feature o componente"`
**Cosa fa:** Scrive test completi che DEVONO fallire (fase RED). Crea la suite di test prima dell'implementazione.
**Esempio:** `/tdd-red "autenticazione utente"`

### `/tdd-green`
**Sintassi:** `/tdd-green "percorso file test"`
**Cosa fa:** Implementa il codice MINIMO per far passare i test falliti (fase GREEN).
**Esempio:** `/tdd-green "tests/auth.test.ts"`

### `/tdd-refactor`
**Sintassi:** `/tdd-refactor "codice o modulo"`
**Cosa fa:** Refactoring mantenendo tutti i test verdi (fase REFACTOR). Migliora struttura e leggibilita'.
**Esempio:** `/tdd-refactor "src/services/auth"`

### `/e2e`
**Sintassi:** `/e2e descrizione del flusso utente`
**Cosa fa:** Genera, mantiene ed esegue test end-to-end con Playwright. Page Object Model, multi-browser, screenshot/video su fallimenti.
**Esempio:** `/e2e Testa il flusso di ricerca e visualizzazione prodotto`

### `/test-coverage`
**Sintassi:** `/test-coverage`
**Cosa fa:** Analizza la copertura dei test, identifica le lacune e genera i test mancanti per raggiungere 80%+.

### `/test-generate`
**Sintassi:** `/test-generate`
**Cosa fa:** Genera automaticamente unit test per il codice esistente. Analizza funzioni, classi e moduli e crea test con happy path, error handling e edge cases.

### `/go-test`
**Sintassi:** `/go-test descrizione`
**Cosa fa:** TDD specifico per Go con table-driven tests, test paralleli, helper di test.
**Esempio:** `/go-test Funzione per validare indirizzi email`

---

## 6. Review per Linguaggio

### `/go-review`
**Sintassi:** `/go-review`
**Cosa fa:** Review Go completa: static analysis, security scanning, concurrency safety, pattern idiomatici.

### `/go-build`
**Sintassi:** `/go-build`
**Cosa fa:** Corregge errori di build Go incrementalmente (go build, go vet, staticcheck, golangci-lint).

### `/python-review`
**Sintassi:** `/python-review`
**Cosa fa:** Review Python completa: static analysis (ruff, mypy), security (bandit), type safety, PEP 8. Supporta Django, FastAPI, Flask.

---

## 7. Sicurezza

### `/security-hardening`
**Sintassi:** `/security-hardening "target" [--depth quick|standard|comprehensive] [--compliance owasp,soc2]`
**Cosa fa:** Hardening di sicurezza completo con approccio defense-in-depth. Controlla autenticazione, autorizzazione, input validation, crittografia.
**Esempio:** `/security-hardening "payment-service" --depth comprehensive --compliance owasp,pci-dss`

### `/security-sast`
**Sintassi:** `/security-sast`
**Cosa fa:** Static Application Security Testing (SAST) per vulnerabilita' nel codice sorgente. Scansiona cross-linguaggio.

### `/security-dependencies`
**Sintassi:** `/security-dependencies`
**Cosa fa:** Scansione vulnerabilita' nelle dipendenze (npm audit, pip-audit, cargo audit). Multi-ecosistema.

---

## 8. Scaffolding Progetti

### `/component-scaffold`
**Sintassi:** `/component-scaffold "specifica componente"`
**Cosa fa:** Genera componenti React/React Native completi con test, storie Storybook e tipi TypeScript.
**Esempio:** `/component-scaffold "UserCard - mostra utente con avatar e azioni"`

### `/typescript-scaffold`
**Sintassi:** `/typescript-scaffold "tipo progetto e descrizione"`
**Cosa fa:** Genera un progetto TypeScript completo (Next.js, Vite, Node.js, Library) con configurazione, test, linting.
**Esempio:** `/typescript-scaffold "Next.js app e-commerce full-stack"`

### `/python-scaffold`
**Sintassi:** `/python-scaffold "tipo progetto e descrizione"`
**Cosa fa:** Genera un progetto Python completo (FastAPI, Django, Library, CLI) con struttura, test, CI/CD.
**Esempio:** `/python-scaffold "FastAPI REST API per data processing"`

---

## 9. Feature Development

### `/full-stack-feature`
**Sintassi:** `/full-stack-feature "descrizione" [--stack react/fastapi] [--api-style rest|graphql]`
**Cosa fa:** Orchestr sviluppo end-to-end di una feature full-stack con checkpoint di approvazione architetturale.
**Esempio:** `/full-stack-feature "Dashboard utente" --stack react/fastapi`

### `/feature-development`
**Sintassi:** `/feature-development "descrizione" [--methodology tdd|bdd] [--complexity simple|medium|complex]`
**Cosa fa:** Sviluppo feature end-to-end dai requisiti al deploy.
**Esempio:** `/feature-development "Sistema pagamenti" --methodology tdd --complexity complex`

---

## 10. Gestione Progetto (Conductor)

### `/setup`
**Sintassi:** `/setup [--resume]`
**Cosa fa:** Inizializza il progetto con Conductor: crea product definition, workflow e configurazione base.

### `/status`
**Sintassi:** `/status [track-id] [--detailed]`
**Cosa fa:** Mostra lo stato del progetto con track attivi, progresso e prossime azioni.

### `/new-track`
**Sintassi:** `/new-track <tipo> <nome>`
**Cosa fa:** Crea un nuovo track (feature/bug/chore/refactor) con specifica e piano di implementazione.
**Esempio:** `/new-track feature "Autenticazione utente"`

### `/implement`
**Sintassi:** `/implement [track-id] [--task X.Y] [--phase N]`
**Cosa fa:** Esegue l'implementazione di un track Conductor con workflow TDD.
**Esempio:** `/implement auth_20250115 --phase 2`

### `/manage`
**Sintassi:** `/manage [--archive|--restore|--delete|--rename] [id]`
**Cosa fa:** Gestisce il ciclo di vita dei track: archivia, ripristina, elimina, rinomina.
**Esempio:** `/manage --archive auth_20250115`

### `/revert`
**Sintassi:** `/revert [track-id|track:phase|track:task]`
**Cosa fa:** Undo git-aware per track, fase o singolo task.
**Esempio:** `/revert auth_20250115:task2.3`

---

## 11. Debug ed Errori

### `/smart-debug`
**Sintassi:** `/smart-debug "descrizione problema"`
**Cosa fa:** Debug AI-powered con osservabilita' e test di ipotesi. Analizza log, stack trace, e genera fix.
**Esempio:** `/smart-debug "Errori timeout intermittenti al checkout"`

### `/error-analysis`
**Sintassi:** `/error-analysis "descrizione errore"`
**Cosa fa:** Analisi sistematica degli errori con Root Cause Analysis e implementazione fix.
**Esempio:** `/error-analysis "NullPointerException in PaymentService"`

### `/error-trace`
**Sintassi:** `/error-trace requisiti`
**Cosa fa:** Configura sistema di error tracking con monitoring e alerting (Sentry, structured logging, dashboard).

---

## 12. Documentazione

### `/update-docs`
**Sintassi:** `/update-docs`
**Cosa fa:** Sincronizza la documentazione con il codebase. Genera tabella script, docs variabili d'ambiente, contributing guide, runbook.

### `/update-codemaps`
**Sintassi:** `/update-codemaps`
**Cosa fa:** Genera documentazione architetturale in `docs/CODEMAPS/`: architecture, backend, frontend, data, dependencies.

---

## 13. Git e PR

### `/git-workflow`
**Sintassi:** `/git-workflow <target> [--skip-tests] [--draft-pr] [--squash] [--conventional]`
**Cosa fa:** Orchestr workflow git completo: review codice, commit convenzionali, creazione PR con template.
**Esempio:** `/git-workflow main --conventional`

### `/pr-enhance`
**Sintassi:** `/pr-enhance`
**Cosa fa:** Migliora una PR esistente: aggiunge descrizione dettagliata, test plan, screenshots, checklist reviewer.

---

## 14. Apprendimento e Pattern

### `/learn`
**Sintassi:** `/learn`
**Cosa fa:** Analizza la sessione corrente ed estrae pattern riutilizzabili. Salva in `~/.claude/skills/learned/`.

### `/learn-eval`
**Sintassi:** `/learn-eval`
**Cosa fa:** Come `/learn` ma con quality gate (punteggio 1-5 su 5 dimensioni). Migliora automaticamente se sotto soglia.

### `/skill-create`
**Sintassi:** `/skill-create [--commits N] [--output dir] [--instincts]`
**Cosa fa:** Analizza la git history per estrarre pattern di coding e generare file SKILL.md.
**Esempio:** `/skill-create --commits 500 --instincts`

### `/instinct-status`
**Sintassi:** `/instinct-status [--domain nome] [--low-confidence] [--high-confidence] [--json]`
**Cosa fa:** Mostra tutti gli instinct appresi con confidenza, raggruppati per dominio.

### `/instinct-export`
**Sintassi:** `/instinct-export [--domain nome] [--min-confidence N] [--format yaml|json|md]`
**Cosa fa:** Esporta instinct in formato condivisibile.
**Esempio:** `/instinct-export --format json --min-confidence 0.5`

### `/instinct-import`
**Sintassi:** `/instinct-import sorgente [--dry-run] [--force] [--merge-strategy higher|local|import]`
**Cosa fa:** Importa instinct da fonti esterne con gestione conflitti.
**Esempio:** `/instinct-import ./team-instincts.yaml --dry-run`

### `/evolve`
**Sintassi:** `/evolve [--execute] [--dry-run] [--domain nome] [--threshold N]`
**Cosa fa:** Raggruppa instinct correlati in strutture superiori (Commands, Skills, Agents).
**Esempio:** `/evolve --domain testing --execute`

---

## 15. Contesto e Sessioni

### `/context-save`
**Sintassi:** `/context-save`
**Cosa fa:** Salva il contesto corrente della sessione (file aperti, stato, decisioni) per ripristinarlo in futuro.

### `/context-restore`
**Sintassi:** `/context-restore`
**Cosa fa:** Ripristina un contesto salvato in precedenza con reidratazione semantica della memoria.

### `/sessions`
**Sintassi:** `/sessions azione [opzioni]`
**Cosa fa:** Gestisce lo storico sessioni Claude Code.
**Azioni:**
- `list [--limit N] [--date YYYY-MM-DD] [--search pattern]`
- `load <id|alias>` - Carica sessione
- `alias <id> <nome>` - Crea alias
- `info <id|alias>` - Statistiche
**Esempio:** `/sessions list --limit 10 --search "auth"`

### `/onboard`
**Sintassi:** `/onboard`
**Cosa fa:** Analizza il codebase e genera un onboarding completo: struttura progetto, tecnologie, convenzioni, punti di ingresso.

---

## 16. Eval e Ottimizzazione

### `/eval`
**Sintassi:** `/eval azione [nome]`
**Cosa fa:** Sviluppo guidato da valutazioni con metriche di successo.
**Azioni:** `define`, `check`, `report`, `list`
**Esempio:** `/eval define autenticazione`

### `/improve-agent`
**Sintassi:** `/improve-agent`
**Cosa fa:** Analizza e migliora le performance degli agenti esistenti attraverso profiling e ottimizzazione.

### `/multi-agent-optimize`
**Sintassi:** `/multi-agent-optimize`
**Cosa fa:** Ottimizzazione olistica delle performance di sistemi multi-agente.

---

## 17. Utilita'

### `/setup-pm`
**Sintassi:** `/setup-pm [--detect] [--global pm] [--project pm] [--list]`
**Cosa fa:** Configura il package manager preferito (npm/pnpm/yarn/bun).
**Esempio:** `/setup-pm --project pnpm`

### `/pm2`
**Sintassi:** `/pm2`
**Cosa fa:** Genera configurazione PM2 per gestione processi. Rileva servizi e crea ecosystem.config.cjs.

### `/claw`
**Sintassi:** `/claw`
**Cosa fa:** Avvia l'agente NanoClaw REPL - assistente AI persistente e session-aware.

---

## Tabella Riepilogativa

| Comando | Uso Principale | Quando Usarlo |
|---|---|---|
| `/plan` | Pianificare prima di codificare | Prima di ogni feature complessa |
| `/orchestrate` | Workflow multi-agente sequenziale | Task complessi multi-step |
| `/team-spawn` | Creare team di agenti | Lavoro parallelo su piu' fronti |
| `/team-feature` | Sviluppo feature parallelo | Feature grandi con piu' componenti |
| `/team-debug` | Debug con ipotesi parallele | Bug complessi da investigare |
| `/tdd` | Sviluppo Test-Driven | Ogni nuova feature o bug fix |
| `/tdd-cycle` | Ciclo TDD completo | Feature con test rigorosi |
| `/code-review` | Review sicurezza e qualita' | Dopo ogni modifica |
| `/full-review` | Review multi-dimensionale | Prima di merge importanti |
| `/build-fix` | Correggi errori di build | Quando la build fallisce |
| `/verify` | Verifica pre-PR | Prima di aprire una PR |
| `/e2e` | Test end-to-end | Flussi utente critici |
| `/test-coverage` | Analisi copertura test | Periodicamente |
| `/smart-debug` | Debug AI-powered | Errori difficili da diagnosticare |
| `/error-analysis` | Analisi root cause | Errori in produzione |
| `/security-hardening` | Hardening sicurezza | Prima del deploy |
| `/refactor-clean` | Pulizia codice morto | Manutenzione periodica |
| `/tech-debt` | Analisi debito tecnico | Planning sprint |
| `/full-stack-feature` | Feature full-stack | Nuove feature end-to-end |
| `/component-scaffold` | Scaffolding componenti | Nuovi componenti React |
| `/git-workflow` | Workflow git completo | Commit e PR |
| `/multi-workflow` | Collaborazione multi-modello | Task che beneficiano di piu' AI |
| `/learn` | Estrai pattern dalla sessione | Fine sessione produttiva |
| `/context-save` | Salva contesto | Prima di interrompere il lavoro |
| `/context-restore` | Ripristina contesto | Riprendere lavoro interrotto |
| `/update-docs` | Aggiorna documentazione | Dopo cambiamenti importanti |
| `/onboard` | Onboarding progetto | Primo approccio a un codebase |
| `/status` | Stato progetto | Check periodico |
