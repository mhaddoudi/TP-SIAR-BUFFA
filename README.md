# 🐍 Slither — Steering Behaviors Game

## 🎮 Description
Ce projet est un jeu inspiré de Slither.io utilisant des **steering behaviors** (comportements de pilotage) pour gérer les déplacements des agents.

Le joueur contrôle un serpent qui doit manger de la nourriture pour grandir tout en évitant les autres serpents contrôlés par l’IA.

---

## 🧠 Steering Behaviors utilisés

- **Seek** : le joueur suit la souris
- **Pursue** : les ennemis anticipent la position du joueur
- **Wander** : les ennemis se déplacent aléatoirement
- **Boundaries** : évite les bords de la map

Ces comportements sont définis dans la classe `Vehicle` et combinés dans les sous-classes.

---

## 🏗️ Architecture

- `Vehicle` : classe de base avec tous les behaviors
- `SnakeBase` : gestion du corps et rendu
- `PlayerSnake` : comportement contrôlé par le joueur
- `EnemySnake` : combinaison de comportements (wander + pursue)

---

## 🛠️ Technologies utilisées

- JavaScript
- p5.js

---

## 💻 IDE et IA

- IDE utilisé : VS Code
- IA utilisée : ChatGPT (aide pour architecture, debug et amélioration des behaviors) et Claude 

---

## 🎥 Vidéo

👉 Lien YouTube : https://youtu.be/swOYQDowWmw


---

## 🧍 MON EXPERIENCE

J’ai choisi de faire un jeu inspiré de Slither parce que c’est un bon cas d’usage pour appliquer les steering behaviors. Ça permet d’avoir plusieurs agents en mouvement avec des comportements différents.

J’ai utilisé plusieurs comportements :

Seek pour que le joueur suive la souris de façon fluide
Pursue pour que les ennemis puissent anticiper les déplacements du joueur
Wander pour donner un comportement plus naturel quand ils ne sont pas en train de chasser
Boundaries pour éviter que les serpents sortent de la zone de jeu

La principale difficulté a été de combiner ces behaviors sans que le mouvement devienne incohérent ou instable. Au début, les serpents avaient des trajectoires un peu aléatoires alors j’ai dû ajuster pas mal de paramètres comme maxSpeed, maxForce ou encore le poids des forces pour trouver le bon équiloibre.

J’ai aussi eu des difficultés sur la gestion des collisions avec un corps segmenté. Ce n’est pas juste une collision simple, il faut prendre en compte plusieurs points du corps. Du coup, j’ai mis en place un système de “trail” pour reconstruire les segments du serpent et gérer les collisions plus proprement.

Pour résoudre ces problèmes, j’ai surtout avancé de manière progressive : j’ai testé chaque behavior séparément, puis je les ai combinés petit à petit en ajustant les paramètres jusqu’à obtenir quelque chose de cohérent.

Ce projet m’a permis de mieux comprendre :

le fonctionnement et la combinaison des steering behaviors
la gestion du mouvement en temps réel
et la structuration d’un projet en orienté objet

J'ai touvé le module intéressant parce qu’il permet d’appliquer des concepts de manière concrète à travers un projet. Le seul point un peu dommage, c’est que le module se déroule sur une seule semaine, ce qui nous met assez vite sous pression et ne laisse pas forcément le temps d’explorer plus en profondeur certains aspects et travailler d'une manière à l'aise.