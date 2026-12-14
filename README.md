A personal landing page made from scratch.
## Aggiornare i progetti

Modifica `data/progetti.json`. La pagina raggruppa le voci per `categoria` e mostra l’`anno` di ciascun progetto. Le categorie e i progetti seguono l’ordine di prima apparizione nel file. Ogni progetto contiene titolo, descrizione, tecnologie e percorso dell'immagine. Puoi aggiungere un link `demo`, un link `repository` o entrambi. Il campo facoltativo `ritaglio` regola il punto di messa a fuoco e lo zoom della miniatura.

Per aggiornare l'anteprima locale esegui `python scripts/build_projects.py` dalla root e ricarica `/progetti`. Netlify esegue la generazione a ogni build.
