# Time’On

Time’On permet de préparer une journée visuelle et de lancer un minuteur. Ouvrir `index.html` dans un navigateur récent. Aucune installation ni compilation.

## Préparer une journée

1. Toucher les activités dans l’ordre souhaité ou choisir une journée type.
2. Utiliser **Créer** pour ajouter une activité avec un nom, une durée facultative et éventuellement un pictogramme ARASAAC. Pour modifier une seule occurrence, toucher sa carte dans la journée.
3. Utiliser **Démarrer**. La vue initiale montre l’activité en cours et la suivante.

Les étapes sans durée se valident avec **Terminé**. Les autres proposent **Commencer**. Arrêter le minuteur avant la fin laisse l’étape en cours. **Retour** permet de revenir à l’étape précédente.

Le menu de préparation **•••** permet de gérer les activités, d’imprimer la journée, de reprendre au début ou de vider la liste. Une modification de la bibliothèque ne change pas les étapes déjà préparées. Pour déplacer une étape, la faire glisser à la souris ou utiliser les commandes **Avant** et **Après** dans sa fiche.

Les journées types peuvent remplacer la préparation ou se combiner. Deux exemples sont intégrés. Les modèles personnels ne durent que le temps de la page.

## Accompagner

Pendant la journée, **Options** permet de remplacer une activité, d’insérer une pause de cinq minutes, de passer une étape ou de revenir à la préparation. Les réglages proposent une activité, deux activités ou toutes les étapes restantes. La protection demande un appui de deux secondes. Elle limite les gestes involontaires et ne constitue pas un contrôle d’accès.

Le minuteur peut aussi être lancé seul. Le signal est silencieux par défaut. La vibration et le plein écran dépendent de l’appareil. Le navigateur peut suspendre le décompte en arrière-plan. L’heure de fin permet de recalculer la durée restante au retour tant que la page reste chargée.

## Confidentialité

Les données de préparation restent en mémoire vive. La fermeture, un rechargement ou la suppression de l’onglet par le système les font perdre, y compris le minuteur, les images et les préférences. L’application ne lit ni ne supprime les anciennes données du navigateur. Elle ne crée ni compte ni sauvegarde automatique. Une impression ou un enregistrement PDF décidé par l’utilisateur produit une copie indépendante.

La recherche en ligne transmet le terme saisi à ARASAAC puis demande les images correspondantes. Ne pas saisir de données personnelles. Seuls les pictogrammes ARASAAC sont proposés. Leur premier chargement nécessite Internet. Chaque image reste ensuite en mémoire pour la durée de la page. En cas d’indisponibilité, les intitulés et le décompte restent utilisables. Le disque affiche au centre l’activité en cours, et l’activité suivante reste en dessous. Le minuteur libre conserve un disque sans pictogramme.

## Maintenance

Le code est réparti entre `index.html`, `css/app.css` et les scripts de `js/`. Lors d’une publication, changer ensemble les paramètres de version des scripts et des styles. Conserver les sauvegardes du projet en dehors du dépôt.

## Crédits

Conçu par Julien, éducateur spécialisé, avec Claude et ChatGPT. Code sous [licence MIT](LICENSE). Les pictogrammes téléchargés depuis [ARASAAC](https://arasaac.org) sont de Sergio Palao, propriété du gouvernement d’Aragon, sous licence CC BY-NC-SA. Conserver ces crédits lors de la diffusion des supports concernés.
