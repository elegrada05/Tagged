# Tagged – versione web con lettura AI (Netlify + Claude Haiku)

Contenuto della cartella:
- `index.html` – l'app (stessa grafica "Good style. Better facts.")
- `netlify/functions/read-label.mjs` – la funzione che manda le foto a Claude tenendo nascosta la chiave API
- `netlify.toml` – dice a Netlify dove sono il sito e la funzione

La chiave API NON va mai scritta dentro index.html: si inserisce solo nelle impostazioni di Netlify.

## 1. Chiave API Anthropic (10 min)
1. Vai su https://console.anthropic.com e crea un account.
2. Billing → aggiungi un po' di credito (l'importo minimo basta: 30 scansioni costano pochi centesimi).
3. Limits → imposta un limite di spesa mensile basso (es. 5 $), così sei sempre coperta.
4. API Keys → Create Key → nome "tagged" → copia la chiave (si vede una volta sola).

## 2. Caricare la cartella su GitHub (5 min)
1. https://github.com → New repository → nome "tagged" → Create.
2. Clicca "uploading an existing file" e trascina TUTTO il contenuto della cartella
   (index.html, netlify.toml e la cartella netlify). Usa Chrome: mantiene le sottocartelle.
3. Commit changes.

## 3. Pubblicare su Netlify (10 min)
1. https://app.netlify.com → Add new project → Import an existing project → GitHub → scegli "tagged".
2. Lascia vuote le impostazioni di build → Deploy.
3. Project configuration → Environment variables → Add a variable:
   - Key: `ANTHROPIC_API_KEY`  ·  Value: la tua chiave
4. Deploys → Trigger deploy → Deploy project (serve un nuovo deploy perché la chiave venga letta).
5. Apri il sito: sotto il pulsante deve comparire "AI reading on". Prova anche da telefono e in incognito.
6. (Facoltativo) Domain management → cambia il nome, es. `tagged-escp.netlify.app`.

## Opzioni
- Modello più preciso (più caro): aggiungi la variabile `ANTHROPIC_MODEL` = `claude-sonnet-5-5` e rifai il deploy.
- Se la riga dice "Basic reading on…", la funzione non è attiva: controlla che la chiave sia inserita e di aver rifatto il deploy.
- Chiunque abbia il link può usare la scansione: il limite di spesa al punto 1.3 ti protegge.
- 
