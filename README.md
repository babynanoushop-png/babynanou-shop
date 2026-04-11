# Maman Zen — L'app des mamans organisées

Application tout-en-un pour aider les mamans à gérer la vie familiale, les
enfants, les repas et le bien-être. L'objectif : alléger la charge mentale.

## Fonctionnalités (prototype)

- 👶 **Suivi des enfants** — profils, sommeil, repas, santé / médicaments
- 📅 **Agenda familial** — rendez-vous médecin, école, etc.
- 🧹 **Tâches de la maison** — todo list partagée
- 🍽️ **Planner repas** — semaine type + génération de la liste de courses
- 🧘 **Espace bien-être** — timer 10 min de sport, pause respiration, pensée du jour
- 📸 **Souvenirs** — journal des moments importants (premier mot, première dent…)

## Stack

Prototype 100 % statique : HTML + CSS + JavaScript vanilla, données stockées en
`localStorage`. Aucune dépendance, aucun build : ouvre `index.html` dans un
navigateur.

## PWA installable

L'app est une **Progressive Web App** : elle s'installe sur mobile (Android,
iOS) et desktop, fonctionne hors-ligne et se relance en plein écran.

- Manifest : `manifest.webmanifest` (nom, icônes, couleurs, `display: standalone`)
- Service worker : `sw.js` (cache app shell + stratégie network-first pour la
  navigation, cache-first pour les assets)
- Icônes : `icon.svg` + variante `maskable`
- Un bouton **📲 Installer** apparaît automatiquement quand le navigateur
  détecte que l'app est installable (événement `beforeinstallprompt`).

Pour tester en local, sers les fichiers via HTTPS ou `localhost` (les service
workers ne tournent pas depuis `file://`) :

```sh
python3 -m http.server 8080
# puis ouvre http://localhost:8080
```

## Design

Style doux et minimaliste, palette pastel :
- beige `#f5e6d8`
- rose nude `#f1c6c0`
- vert sauge `#b7c9a8`

## Roadmap

- Synchronisation cloud (version premium)
- Recettes illimitées + suggestions
- Statistiques sommeil / repas
- Calendrier partagé entre parents
- Application mobile (PWA)
