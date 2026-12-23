# Flip Card Memory Game

A memory game built with plain HTML, CSS and JavaScript. Flip two cards at a time and find all the matching pairs in as few moves as you can.

**Play it here:** https://jonnalathrisha.github.io/flip-card-game/

![The game board with some pairs matched](screenshots/game.png)

## Features

- Three difficulty levels: Easy (6 pairs), Medium (8 pairs) and Hard (12 pairs)
- Move counter, timer and pairs-found counter
- Best score for each level saved in the browser with `localStorage`
- 3D card flip animation done in CSS
- Cards are shuffled with the Fisher-Yates algorithm on every new game
- Works on phones and can be played with the keyboard (Tab and Enter)

## How it works

- `index.html` holds the page structure
- `style.css` holds the layout and the flip animation (`transform: rotateY` with `backface-visibility`)
- `script.js` holds the game logic: building the deck, flipping cards, checking for a match, locking the board while two unmatched cards are showing, and saving the best score

## Run it locally

Download the files and open `index.html` in a browser. No install is needed.

## Built with

HTML5, CSS3, JavaScript (DOM manipulation and event handling)
