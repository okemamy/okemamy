# okemamy

## Mettre à jour les projets

Les projets sont définis dans `projects.js`. Après une modification, régénérez la version HTML statique (lue par Google et les assistants IA qui n'exécutent pas JavaScript) :

```bash
node tools/prerender-projects.js
```

Pensez aussi à mettre à jour `llms.txt` (résumé du site destiné aux IA) si les services, projets ou contacts changent.
