# Espace ASSDCA

Messages, projets et communication de l'association, au même endroit.

- Emails : lus et envoyés dans Outlook, au nom de la personne connectée. Aucun email n'est copié dans ce dépôt ni dans SharePoint.
- Suivi des emails (statut, responsable, notes) : rangé dans un dossier interne de chaque boîte, donc protégé par les droits de cette boîte.
- Accès et modèles : dossier SharePoint `intradoc / Direction Générale ASSDCA / Application Espace`.
- Projets et publications : mêmes fichiers que « Suivi des projets » et « Communication ».
- Ce dépôt ne contient que le code : aucune donnée, aucun mot de passe.

Tant que `clientId` est vide dans `config.js`, l'application fonctionne en démonstration avec des contenus fictifs.
Mise à jour : augmenter `VERSION` dans `js/app.js`, `version.json` et les `?v=` de `index.html`.

## Version 5

- Signature « classique » en vrai texte (données personnelles gardées dans la boîte de chacun, jamais dans ce dépôt).
- Envoi différé de 10 secondes (`delaiEnvoi` dans `config.js` pour changer la durée), pièce jointe rangée dans un projet, email confié à un collègue, classement automatique, bilan des boîtes.
- Agenda : autorisation Microsoft déléguée supplémentaire `Calendars.ReadWrite`, demandée seulement quand la personne touche « Autoriser l'agenda ».
