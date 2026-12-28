# Kaze Courier

A small browser game. Kaze, a sky courier, rides a paper plane over the sunset clouds.

## Play

- You score by flying further. Each letter is worth 10 more points.
- A storm costs one of your three planes. Lose all three and the flight ends.
- The plane slowly sinks. Touching the clouds ends the flight at once.
- The longer you fly, the faster it gets, and storms start to drift.

| | |
| --- | --- |
| Steer | Arrow keys, WASD, or drag with a finger or mouse |
| Pause | P, Esc or the button in the top corner |
| Sound | The button on the start and pause screens |

Your best score is saved in your browser.

## Run it yourself

There is nothing to install or build. Start a local server and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

Run the tests with Node 20 or newer:

```bash
npm test
```

Everything is drawn in code, and Kaze is an original character.
