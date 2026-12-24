# MK Nail’s · Valence

Démo Next.js 16 et React 19. Utiliser uniquement des données fictives. Les photos WebP illustrent une ambiance. Les tarifs viennent du brief, les horaires et durées sont des exemples.

## Lancement local

Avec Node 22 ou 24, depuis le dossier extrait

```sh
npm ci
echo "DEMO_PASSWORD=$(openssl rand -hex 16)" > .env.local
npm run dev
```

Ouvrir http://localhost:3000 et /admin avec la valeur de DEMO_PASSWORD. Conserver le fichier .env.local privé. Un unique processus écrit dans .mk.json. Arrêter le serveur avant de sauvegarder ou de déplacer ce fichier. Pour repartir à zéro, le déplacer hors du projet.

## Gérer la démo

- Agenda et Clientes regroupent les réservations. Le chiffre estimé additionne les prestations non annulées, toutes dates confondues.
- Prestations règle les noms, prix et durées. Le Nail Art correspond à un ongle au tarif de base.
- Disponibilités gère une plage par jour et les dates bloquées. Les fermetures ne suppriment aucun rendez-vous existant. Les créneaux commencent tous les quarts d’heure sur 180 jours. Le formulaire actualise les places toutes les six secondes.
- Photos accepte les images de la galerie, compressées dans le navigateur. Limite de 3,5 Mo pour la configuration entière. Pour remplacer l’accueil et la présentation, remplacer public/hero.webp, 7.webp et 8.webp.
- Contact active les réseaux une fois les URL et le numéro international WhatsApp saisis. Avis sert à valider ou retirer les témoignages.
- Conserver le lien privé après chaque confirmation. Une modification invalide le lien précédent.

## Vérification

Sur une démo locale vierge avec Chromium à /usr/bin/chromium, lancer npm test pendant que le serveur fonctionne. Ce test crée des réservations fictives et les annule. Le script shot.cjs produit des captures dans /tmp.

## Avant diffusion réelle

Exécuter schema.sql sur un projet Supabase dédié, créer le compte propriétaire dans Auth, désactiver les inscriptions publiques. Configurer côté serveur SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY et ADMIN_EMAIL. Ne jamais exposer la clé service au navigateur. Le serveur compare le numéro de version à l’écriture. Cette migration de démo garde un document unique. Migrer les images vers Storage et séparer les tables avant une montée en charge.

Configurer SITE_URL sans barre finale, RESEND_API_KEY et MAIL_FROM avec un domaine vérifié. Tester les confirmations, annulations, accès et retours du fournisseur. Sans messagerie, le lien privé reste disponible à l’écran. Vercel nécessite la base distante. Compiler avec npm run build puis npm start.

Faire valider les conditions, durées, coordonnées et mentions légales, la politique de conservation et l’intégration Google Maps. Retirer les libellés de démonstration après validation. Prévoir une limitation de débit partagée en production. Vérifier sur appareils physiques et navigateurs cibles.

## GitHub Pages

[Ouvrir la vitrine](https://falmonmickael260-commits.github.io/MkNails/)

La branche main contient le projet complet. Pour générer la vitrine depuis une copie propre, installer les dépendances avec npm ci puis lancer bash pages.sh. Publier le contenu du nouveau dossier .pages-*/out à la racine de gh-pages, fichier .nojekyll compris. Cette version ne demande aucune coordonnée, simule les créneaux et masque les fonctions nécessitant le serveur.
