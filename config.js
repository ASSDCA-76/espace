// Configuration de l'Espace ASSDCA.
// Tant que clientId est vide, l'application fonctionne en MODE DÉMONSTRATION (données fictives, dans le navigateur).
window.APP_CONFIG = {
  // Annuaire Microsoft 365 de l'ASSDCA (Entra ID > Vue d'ensemble)
  tenantId: "f5b9fb83-9922-4855-92a2-fda22aeeb876",
  // Inscription d'application « Espace ASSDCA » (Entra ID > Inscriptions d'applications), distincte des autres applications
  clientId: "f747388f-cced-4925-bf99-811e2e030b56",
  // Bibliothèque SharePoint commune et dossiers utilisés
  site: "assdca76200.sharepoint.com:/sites/intradoc",
  bibliotheque: "/sites/intradoc/Documents partages",
  dossierEspace: "Direction Générale ASSDCA/Application Espace",
  dossierProjets: "Direction Générale ASSDCA/Instances/Conseil d'administration/Projets ASSDCA",
  dossierCom: "Direction communication/Application communication",
  suiviUrl: "https://assdca-76.github.io/suivi-projets/",
  zeusUrl: "https://zeus.assdca.fr/",
  comUrl: "https://assdca-76.github.io/communication/",
  // Application de vote de l'assemblée : seules ses informations publiques sont lues (date, lieu, ordre du jour). La clé est publique par nature
  voteUrl: "https://assdca-76.github.io/vote/",
  voteBase: "https://akhbpmcutcbuaaixcttr.supabase.co",
  voteCle: "sb_publishable_5vqxgpu7pvAIrD0hJDONIA_-gzUqG8n",
  // Administrateurs de secours : toujours administrateurs
  admins: ["morgan.jovelin@assdca.fr"]
};
