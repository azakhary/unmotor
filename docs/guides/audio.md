# Music, character voices and sound effects

Try one scene with three sounds. Music plays as a ferry approaches the dock. The captain calls “All aboard!” and a bell rings when the gate opens.

## Choose the sounds

Use your own recordings or sounds you have permission to use. Two optional services can help you create them.

- **[Suno](https://suno.com/)** generates music from a description. For the ferry, describe a quiet instrumental track that leaves room for speech.
- **[ElevenLabs](https://elevenlabs.io/)** turns the captain’s written line into speech. Its [sound effects tool](https://elevenlabs.io/sound-effects) can also make a short brass bell sound.

Before you publish the game, check the terms for each file and the plan you used to create it. Bundle the files with the game so playback needs no connection to either service.

## Play the scene

Start [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) when the player presses Play. Loop the music quietly. Lower its volume while the captain speaks. Play the bell once from the same [event](../recipes/impact.md) that opens the gate.

Try two crossings. If the bell rings twice on the second trip, look for a second copy of the gate listener. Pause and resume during the captain’s line. Listen for overlapping voices. Mute the game and make sure the player can still see when to board.
