# Galop Royal

![Galop Royal](media/thumbnail.png)

[Télécharger Galop Royal 1.4](releases/Galop-Royal-v1.4-build8.apk)

## Version 1.4

- Dix mots terminés rapportent un choix en boutique, en course et en horde.
- Les parents sélectionnent une ou plusieurs listes. Le jeu tire les mots dans leur sélection et favorise les mots difficiles. Les petites listes peuvent être répétées pour atteindre dix mots.
- Les cavalières sont des dessins complets. La tête, le torse et les jambes restent liés dans la même illustration. La selle, les rênes et les étriers sont ancrés sur la monture, les mains et les pieds.
- Les trolls vaincus sont éjectés hors de l’écran avant l’arrivée du suivant. Sa minuterie commence après son arrivée.
- The Princess’s Waltz, fournie par l’utilisateur, joue en boucle. Un bouton coupe la musique. Son volume baisse pendant la dictée et elle se met en pause en quittant le jeu.
- Les deux téléphones doivent utiliser la version 1.4 pour les duels à dix mots. Les listes choisies par l’hôte servent aux deux joueuses.

| Vestiaire | Troll repoussé |
| --- | --- |
| ![Vestiaire](media/vestiaire-v1.4.png) | ![Éjection](media/ejection-v1.4.png) |

## Mises à jour

Le jeu vérifie GitHub au lancement et télécharge une nouvelle version. Android demande ensuite de confirmer son installation. Une vérification manuelle est disponible dans l’espace Parents. Le téléphone doit autoriser Galop Royal à installer une application.

Les versions antérieures à 1.2 nécessitent une première installation plus récente. Les mises à jour gardent le même identifiant et la même clé de signature pour conserver les sauvegardes.

## Publication

Les sources Android et les assets sont dans game/. Compiler les fichiers Java avec Android SDK 34, empaqueter les assets et signer avec la clé originale conservée hors du dépôt. Augmenter versionCode, ajouter l’APK avec un nom unique dans releases/ et modifier update.json avec sa version, son chemin et son SHA-256. Publier sur main.

Le manifeste et l’APK sont lus au même commit GitHub pour éviter un mélange de versions en cache. La clé privée et les sauvegardes des enfants sont conservées hors du dépôt. Les manifestes placés avec les assets indiquent la provenance des illustrations et de la musique.
