# Card Stack

Paste the notes and links you saved, one for each line or paragraph. You get five a day, mixed from the whole pile, and keep each one or let it go. Swipe, use the arrow keys or press the buttons.

- `stack.js` splits pasted text into cards, picks the day's five and moves cards. It never touches the page.
- `page.js` draws the card, saves the stack and runs the buttons, keys and swipes.
- `cover.svg` is the picture on the front page.

The stack is kept in the browser's own storage on one device, not in the link, because saved notes can be private. Nothing is sent anywhere. "Download all" makes a text file that can be pasted back in with "Each paragraph".
