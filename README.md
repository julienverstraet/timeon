# Time'On

Un minuteur visuel qui montre **combien de temps il reste** et **ce qui vient
après**, sans rien à lire et sans rien à installer.

→ <https://julienverstraet.github.io/timeon/>

Troisième application de la suite **Com'Pass**, après
[Pictool](https://julienverstraet.github.io/pictool/) (fabriquer et imprimer
des supports visuels) et [Com'On](https://julienverstraet.github.io/comon/)
(parler avec des pictogrammes).

## Ce que ça fait

Les minuteurs disent combien de temps. Ils ne disent jamais quoi ensuite.
C'est tout l'écart que cette application comble : **au centre du cadran, le
pictogramme de ce qui vient après**.

- **Des durées préparées, pas tapées.** On règle une fois pour toutes trois à
  six durées, chacune avec son pictogramme, son mot et son signal de fin.
  Ensuite, il suffit d'appuyer dessus.
- **La durée choisie occupe toujours le cercle entier.** Une minute fait un
  tour complet, comme une heure : une seule forme visuelle, la même à chaque
  fois.
- **L'ordre des boutons ne change jamais.** Aucun tri par fréquence d'usage :
  le geste doit être le même à chaque fois.
- **Le signal de fin se choisit** : silence et disque vide, son doux, ou
  vibration là où l'appareil vibre — l'option est masquée ailleurs, plutôt
  que de proposer un réglage sans effet. Une alarme sonore est une agression
  sensorielle pour une partie des personnes concernées.
- **Un décompte en chiffres, en option.** Décoché par défaut, et réglé une
  fois pour l'application entière — savoir lire des chiffres est une
  propriété de la personne, pas de l'activité. Il s'affiche **sous** le disque
  et sous le mot, jamais dans le cadran : le centre appartient au
  pictogramme. Il n'est jamais récité par un lecteur d'écran.
- **Aucun clignotement**, nulle part — ni pour le risque de crise
  d'épilepsie, ni pour la charge sensorielle.
- **Pas de pause**, volontairement : un minuteur qu'on met en pause apprend
  que le temps est négociable, ce qui défait ce à quoi il sert.

## Vie privée

- **Rien à installer** : une page, ouverte dans un navigateur.
- **Aucun compte**, aucun identifiant, aucune inscription.
- **Aucune donnée ne sort de l'appareil** : pas de traceur, pas de mesure
  d'audience, pas de serveur. Les durées réglées, les images de pictogrammes
  et le thème sont dans le `localStorage` du navigateur, et nulle part
  ailleurs.
- **Aucune publicité**, et une seule dépendance extérieure assumée : l'API
  ARASAAC, pour chercher les pictogrammes. Elle n'est sollicitée qu'au moment
  du réglage, et ne reçoit que des mots de vocabulaire.

Le réglage a besoin d'Internet ; **le minuteur en marche n'en a pas besoin**,
parce que l'image du pictogramme est enregistrée sur l'appareil au moment du
choix.

## Pictogrammes

Les pictogrammes sont l'œuvre de **Sergio Palao** pour
[ARASAAC](https://arasaac.org), qui les distribue sous licence
**CC BY-NC-SA** pour le gouvernement d'Aragon.

## Les fichiers

| | |
|---|---|
| `index.html` | les deux écrans et les deux panneaux de réglage |
| `css/app.css` | la feuille de style, thème sombre d'abord |
| `js/arasaac.js` | la banque de pictogrammes, reprise et simplifiée de Pictool |
| `js/memoire.js` | ce qui est gardé sur l'appareil, et rien ailleurs |
| `js/signal.js` | le signal de fin : silence, son doux, vibration |
| `js/minuteur.js` | le temps qui passe — horodatage absolu, verrou d'écran |
| `js/reglage.js` | préparer les durées |
| `js/app.js` | les écrans, et ce qui les relie |

Aucune étape de construction, aucun cadriciel, aucune dépendance. Du
JavaScript simple, un fichier par sujet.

Pour essayer en local dans les mêmes conditions qu'une mise en ligne :

```
powershell -ExecutionPolicy Bypass -File tools\serve.ps1
```

puis ouvrir <http://localhost:8101/>. L'application fonctionne aussi en
ouvrant `index.html` directement.

## Mise en ligne

`git push` sur `main` : GitHub Pages publie tout seul.

**À ne pas oublier** : GitHub Pages sert les fichiers avec
`Cache-Control: max-age=600`. Sans numéro de version, une mise en ligne
s'affiche cassée pendant dix minutes pour qui a déjà visité le site. Donc
`?v=N` sur la feuille de style **et sur tous les scripts**, le même numéro
partout, incrémenté d'un coup à chaque mise en ligne.

## Licence

Code sous licence MIT, au nom de Julien Verstraet — voir `LICENSE`.
Les pictogrammes restent sous la licence d'ARASAAC.
