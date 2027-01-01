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

## Version 8

- `js/bureau.js` : recherche unique, qui attend quoi, notes, réunions, décisions, échéances, fil par personne avec Teams.
- Réunions, décisions et échéances : `reunions.json` dans « Application Espace », partagé seulement avec les personnes à qui un administrateur ouvre cet écran.
- Notes et attentes personnelles : dans la boîte de chacun, jamais dans SharePoint.
- Teams : autorisations déléguées `Chat.Read` et `ChatMessage.Send`, demandées seulement quand la personne touche « Autoriser Teams ».

## Version 10

Les pages sont rangées en cinq menus : Accueil, Échanges, Actions, Association, Réglages (fonction `GROUPES` de `js/app.js`). Le bouton « Créer » ajoute un élément depuis n'importe quelle page. Dans Messages, glisser un email le met à la corbeille d'Outlook, et un appui long ou « Sélectionner » permet d'en choisir plusieurs.

## Version 11

Le bouton « Corbeille » de Messages ouvre les éléments supprimés d'Outlook. « Remettre en place » en sort un ou plusieurs emails.

## Version 13

Huit dossiers Outlook servent aussi de catégories (`CLASSEMENT` dans `js/outils.js`). La page « Dossiers Outlook » range les anciens dossiers et trie la réception, après accord. Un email se classe par bouton, par glissement à droite ou après une réponse.

## Version 14

Échéances : « Coller une liste » ajoute plusieurs dates après vérification. « Expéditeurs écartés » met à la corbeille les emails des expéditeurs choisis, à la lecture de la boîte. « Dossiers Outlook » trie aussi l'Archive, par groupes.

## Version 15

Envoi programmé (l'heure de départ est confiée à Exchange), transmission d'une facture en un geste, raccourcis sur l'icône (`shortcuts` du manifeste).

## Version 26.1

Échéance « Renouveler les clés Facebook et Instagram », pour les administrateurs seulement : la date de fin est lue dans `Application communication / Relais / relais.json`, donc rien n'est à saisir après un renouvellement. Rappel 21 jours avant, puis 7 jours avant et la veille si les alertes de l'agenda sont activées. La fiche contient la marche à suivre et aucune clé.

## Version 26

« Contributions AG » (`js/contrib.js`) : une fiche par champ (ESS, sécurité civile, communication, finances) pour préparer les diapositives de l'assemblée.
- Dossiers SharePoint `Application Espace / Contributions / <champ>` : `fiche.json` et les fichiers déposés (`Fichiers/`). Chaque dossier n'est partagé qu'avec les responsables de son champ ; l'administrateur les voit tous.
- Les responsables sont choisis dans l'annuaire Microsoft 365 depuis « Contributions AG › Gérer les responsables ». Ce choix vaut approbation : la personne est ajoutée à `acces.json` (champ `contrib`), sans autre page. Le lien vers sa fiche part depuis la boîte de l'administrateur.
- Un responsable qui n'a que des fiches ne voit qu'elles : ni messagerie, ni agenda, ni bouton « Créer ».
- Enregistrement automatique ; en cas d'enregistrement simultané, les changements des deux personnes sont fusionnés champ par champ.
- Aperçu des diapositives aux couleurs de la charte ; « Préparer les diapositives » imprime toutes les fiches en PDF 16:9, à charger dans la régie du vote.
- Finances : l'export AssoConnect (Excel ou CSV) est lu dans le navigateur (`js/xlsx-lecteur.js`) pour proposer les totaux, à vérifier.

## Version 25.3

« Assemblée » lit l'ordre du jour avec la clé de l'Espace créée dans l'application de vote (Administration > Réglages > « Clé de l'Espace ASSDCA »), car il n'est plus sur la page publique du vote. Un administrateur la colle une fois (« Coller la clé ») ; elle est rangée dans `assemblee.json`, lisible seulement par les personnes autorisées à cet écran. Sans clé, l'écran fonctionne sans l'ordre du jour.

## Version 25.2

Une rubrique de plus de quatre pages (`charge0` dans `js/app.js`) s'ouvre, sur téléphone et tablette, sur un sommaire rangé par groupes (`#menu-asso`, `#menu-reglages`) au lieu d'une rangée de bulles. Chaque page garde un retour vers son sommaire. Dans `GROUPES`, le quatrième élément d'une page est son groupe et le cinquième sa description. Seules les pages ouvertes à la personne y figurent. Sur ordinateur, le menu de gauche affiche les mêmes groupes.

## Version 25.1

- « Assemblée » reprend la date, l'heure, le lieu, l'ordre du jour, la date limite des candidatures et celle du dîner réglés dans l'application de vote (`voteUrl`, `voteBase`, `voteCle` dans `config.js`). Seule sa fonction publique `config_publique` est appelée, en lecture, par les personnes à qui l'écran est ouvert. Ni adhérent, ni émargement, ni vote n'est lu. L'Espace signale les écarts entre les deux applications, les points obligatoires absents de l'ordre du jour et une date de candidature trop tardive, et propose les étapes propres au vote.
- « CAP 2031 » est visible en entier avant le vote, comme un projet. « Le plan d'action est voté » note la date ; le point trimestriel n'est demandé qu'ensuite.

## Version 25

Menu Association, deux pages, dans `js/pilotage.js`. Chacune a son propre fichier dans « Application Espace », créé au premier usage et partagé seulement avec les personnes à qui un administrateur ouvre l'écran.

- « Assemblée » (`assemblee.json`) : vingt étapes proposées, dates limites calculées à partir de la date de l'assemblée, délais et articles des statuts de 2024 (`MODELE` et `REGLES`), responsables, documents, reprise de la liste l'année suivante. Un administrateur gère tout ; un responsable tient ses propres étapes. La date est partagée avec la page Conseil. Le vote et l'émargement restent dans leur application.
- « CAP 2031 » (`cap2031.json`) : tableau de bord des chantiers. État, étapes, difficulté, décision attendue, point demandé chaque trimestre au responsable, présentation plein écran. Aucun chantier réel n'est écrit dans le code.
- Alertes du téléphone, recherche, copies de sécurité et contrôle des partages prennent en compte ces deux pages.

## Version 24.1

Conseil : le nom se choisit dans l'annuaire dès les premières lettres (prénom, nom ou adresse, sans accent). L'adresse est remplie avec le nom. Comptes masqués et boîtes partagées ne sont pas proposés. Un nom hors annuaire reste possible.

## Version 24

Page « Conseil » (menu Association) : candidatures et conditions, mandats, fonctions, parcours d'accueil d'un administrateur, présences et règle des trois absences. Les articles viennent de `STATUTS` dans `js/conseil.js` : statuts de 2024, et statuts révisés à activer seulement après leur vote. Données dans `conseil.json`, partagé avec les seules personnes à qui l'écran « Conseil d'administration » est ouvert. Les convocations restent dans Zeus. La déclaration de liens d'intérêts, absente des statuts, est arrêtée par défaut.

Échéances : seulement les conventions engagées par le conseil et les agréments. Les véhicules et le matériel relèvent de Zeus : ils ne sont plus affichés ni signalés, et « Faire le tri » les retire après une copie de sécurité.

## Version 23.3

- Liste : les emails d'un même échange tiennent sur une ligne, avec leur nombre. Replié, un geste ou une sélection vise tout l'échange, sauf les emails envoyés ; déplié, chaque email se traite seul.
- Email ouvert : barre d'actions toujours visible en bas (répondre, classer, non lu, supprimer, plus).
- Recherche : un mot en cours de frappe n'est plus effacé quand la liste se met à jour.

## Version 23.2

Visite guidée : proposée une seule fois à une personne qui n'a encore rien fait dans l'Espace, page par page, selon ses accès. Elle se relance depuis les initiales, en haut à droite.

Pièces jointes : trombone dans la liste, bloc en haut de l'email, lecture dans l'Espace des PDF, images et textes. Une pièce déclarée « incorporée » par l'expéditeur, mais absente du texte, est maintenant montrée. PDF.js 6.5.438 (Mozilla, licence Apache 2.0) est dans `vendor/pdfjs/`, chargé seulement à l'ouverture d'un PDF ; les scripts contenus dans un PDF ne sont jamais exécutés.

## Version 23.1

- Classement : chacun garde ses dossiers Outlook. Les huit dossiers (`CLASSEMENT` dans `js/outils.js`) ne servent que dans la boîte qui les a déjà ; ailleurs, « Mes dossiers » montre ceux de la personne, « Classer » les propose et peut en créer un.
- Les catégories automatiques ne sont plus écrites que dans la boîte personnelle de la personne qui utilise les huit dossiers, jamais dans une boîte partagée.
- Essai d'alerte à 10 minutes. Numéros de version comparés partie par partie (23.10 suit 23.9).

## Version 23

Alertes : heure au choix (10 h par défaut), période de vacances et week-ends sans alerte. Une alerte tombant un jour de repos attend le premier jour travaillé, ou passe au dernier jour avant l'absence si l'échéance tombe pendant celle-ci.

## Version 22

- Alertes : rappels de 15 minutes posés dans l'agenda principal d'Outlook (catégorie « Espace ASSDCA », privés, sans bloquer l'agenda), pour les 120 jours à venir. Ils portent une marque propre à l'Espace : les autres rendez-vous ne sont jamais touchés. Un rappel retiré à la main n'est pas reposé. Une source illisible ne fait rien supprimer.
- Autorisation utilisée : `Calendars.ReadWrite`, déjà en place. Rien n'est ajouté tant que la personne n'active pas la page « Alertes ».
- Confier un email, le faire valider ou le renvoyer à corriger peut aussi prévenir le collègue par email.

## Version 21

Fiche d'accès : « Prévenir par email » envoie à la personne un message préparé selon ce qui lui est ouvert, depuis la boîte de l'administrateur, qui peut le relire. Coché pour un premier accès, décoché pour un changement. Rien ne part si le partage SharePoint a échoué. Une demande d'accès s'approuve avec la même fiche.

## Version 20

- Annuaire (administrateurs) : comptes Microsoft 365 de l'association, recherche, filtre, comptes masqués. Autorisation déléguée `User.ReadBasic.All` (noms et adresses), demandée seulement à l'ouverture de cette page.
- Fiche d'accès : un administrateur donne ou retire l'accès, les boîtes et les écrans. Les partages SharePoint de l'Espace suivent, y compris pour un administrateur. Ce qui reste à faire ailleurs est affiché.
- Les pages Annuaire et Accès ne s'affichent que pour un administrateur.

## Versions 18 et 19

- Suivi : première lecture complète, puis seulement les fiches qui ont changé. Les réglages personnels sont toujours retrouvés, quel que soit le nombre d'emails suivis.
- Le filtre des nouveaux expéditeurs et les réponses attendues se mettent à jour à chaque lecture automatique.
- Un email en cours d'écriture est gardé en brouillon toutes les 30 secondes (`delaiBrouillon` dans `config.js`) et quand on quitte l'application. Un brouillon de réponse garde l'email d'origine intact.
- Accès : copie de sécurité hebdomadaire dans « Application Espace / Sauvegardes », retour à une copie, contrôle des partages SharePoint, alerte si un retrait d'accès est incomplet.
- Connexion : `vendor/msal-browser.min.js` est la version 4.30.0 officielle (support long). La version 5 demandera une nouvelle adresse de retour dans Entra.
- Essais : `bash essais/lance.sh` (données fictives). GitHub les lance à chaque envoi. Une version passe d'abord par la branche `essai`, puis par `main` si tout est réussi.

## Version 17

- Plus tard : un email quitte la liste et revient en tête le jour choisi. À l'envoi, « Si personne ne répond » note une attente, close dès qu'une réponse arrive.
- Nouveaux expéditeurs : filtre à activer dans « Expéditeurs écartés » ; un inconnu est présenté à part, jamais caché ni supprimé.
- Brouillon à valider, dans les boîtes partagées : l'un prépare, l'autre relit, envoie ou renvoie à corriger.
- Subventions : dépôt, pièces, montants et bilan à rendre, avec rappel 45 jours avant (`subventions` dans `reunions.json`).

## Version 16

Un email ouvert affiche les autres emails du même échange. Avant l'envoi, l'Espace signale une pièce jointe oubliée, une adresse douteuse ou un passage à compléter (`CONTROLE` dans `js/outils.js`).
