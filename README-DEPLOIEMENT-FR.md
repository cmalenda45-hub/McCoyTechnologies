# MC TECHNOLOGIE — dossier de déploiement Cloudflare

## État réel de ce paquet
Ce dossier contient l'application de vœux existante, des en-têtes HTTP de sécurité, un endpoint de diagnostic et une première migration D1 pour préparer le backend.

**Ce n'est pas encore la plateforme complète avec comptes ni connexions sociales.** L'inscription sécurisée par e-mail/SMS exige un fournisseur d'envoi et une validation serveur. Les connexions Facebook, TikTok, Instagram, Telegram et Snapchat exigent les applications développeur, identifiants OAuth, URL de retour et approbations correspondantes. WhatsApp propose des mécanismes distincts (partage par lien et API Business); un simple bouton de partage ne connecte pas un compte WhatsApp.

Aucun secret ni identifiant de réseau social ne doit être placé dans `index.html`, dans le dépôt public ou envoyé dans le chat.

## 1. Publier le site sur Cloudflare Pages

1. Créer/ouvrir un compte Cloudflare : https://dash.cloudflare.com/sign-up
2. Créer un dépôt GitHub privé : https://github.com/new
3. Décompresser ce ZIP et envoyer le contenu du dossier `MC_TECHNOLOGIE_CLOUDFLARE` dans le dépôt.
4. Dans Cloudflare : Workers & Pages → Create application → Pages → Connect to Git.
5. Choisir le dépôt, branche `main`.
6. Pour ce site HTML statique : Build command vide (ou `exit 0` si demandé); Build output directory `.` (racine du dépôt). Le fichier `index.html` doit être à la racine.
7. Déployer. Cloudflare fournit une adresse `https://nom-du-projet.pages.dev`.

Documentation officielle : https://developers.cloudflare.com/pages/configuration/git-integration/ et https://developers.cloudflare.com/pages/framework-guides/deploy-anything/.

## 2. Préparer la base D1

Dans Cloudflare Dashboard → Workers & Pages → D1 SQL Database → Create database. Nom suggéré : `mc-technologie-users`.

Exécuter le SQL de `migrations/0001_initial.sql` dans la console D1. Puis relier la base au projet Pages avec le binding `DB` (Settings → Functions → D1 database bindings). Mettre à jour `wrangler.toml` avec le vrai `database_id` si déploiement via Wrangler.

## 3. Variables/secrets à configurer plus tard

Utiliser les paramètres Secrets de Cloudflare, jamais du code public :
- AUTH_EMAIL_PROVIDER_KEY et AUTH_EMAIL_FROM
- AUTH_SMS_PROVIDER_KEY et AUTH_SMS_SENDER
- SESSION_SIGNING_SECRET (généré aléatoirement, long)
- TOKEN_ENCRYPTION_KEY (clé dédiée, rotation prévue)
- OAuth client IDs/secrets et redirect URLs pour chaque fournisseur effectivement approuvé

Ne pas activer les écrans de connexion tant que les fonctions serveur de vérification OTP, limitation de tentatives, sessions HttpOnly/Secure/SameSite, CSRF et révocation ne sont pas implémentées et testées.

## 4. Réseaux sociaux : portée réaliste

- WhatsApp : partage d'un texte/lien; API WhatsApp Business uniquement après configuration Business et validation Meta.
- Facebook : partage web et/ou OAuth Meta selon les permissions approuvées.
- Instagram : partage natif depuis mobile; l'accès API dépend du type de compte et des permissions Meta.
- TikTok : partage natif; publication/connexion API soumise aux produits développeur et permissions TikTok.
- Telegram : partage par lien; connexion de compte uniquement via les mécanismes Telegram prévus.
- Snapchat : partage via le système de partage mobile ou Snap Kit après enregistrement/approbation.

L'utilisateur doit toujours être redirigé vers le fournisseur officiel pour autoriser l'accès. Ne jamais collecter les mots de passe des réseaux sociaux.

## 5. Vérifications avant lancement public

- Configurer Turnstile sur les formulaires publics.
- Ajouter rate limiting sur inscription, OTP et connexion.
- Hash des codes OTP, expiration courte, nombre d'essais limité et usage unique.
- Cookies de session HttpOnly + Secure + SameSite; rotation de session après connexion.
- Chiffrer les jetons OAuth au repos et ne jamais les renvoyer au navigateur.
- Vérifier les URL de redirection OAuth par liste blanche exacte.
- Politique de confidentialité, conditions, suppression de compte et contact de support.
- Tester sur Android, iOS et ordinateur; vérifier partage et PWA en HTTPS.

## 6. Diagnostic

Après déploiement, ouvrir `/api/health`. La réponse actuelle indique explicitement `authentication: not-configured` et `social_oauth: not-configured`. Ce statut doit rester ainsi jusqu'à la mise en place réelle et aux tests du backend.

## Coûts

Le plan gratuit Cloudflare a des quotas et limites; il n'inclut pas nécessairement l'envoi de SMS/e-mails ni les services tiers d'authentification. Vérifier les limites et tarifs à jour : https://www.cloudflare.com/plans/developer-platform-pricing/ et https://developers.cloudflare.com/d1/platform/pricing/.
