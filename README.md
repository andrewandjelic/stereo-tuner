# Stereo tuner

Listens to a stereo through your laptop's microphone and shows where to set its equalizer sliders. Built for a family Pioneer SX-201 receiver and PD-M455 CD player that sounded muddy, so the page looks like them.

**Try it: [andrewandjelic.github.io/stereo-tuner](https://andrewandjelic.github.io/stereo-tuner/)** (use Chrome on a laptop, and allow the microphone)

![The page, drawn as the two Pioneer units with a remote](docs/panel.jpg)

After each 20-second listen, it shows where to move the real sliders:

![Large slider guide showing the target and current position of each slider](docs/levels.jpg)

## See the sound

Click the spectrogram, press F, or press **View** on any recording to fill the screen. Low notes are at the bottom, high notes at the top, and brighter means louder. The five lines are the five sliders. These are real recordings of the stereo.

**Before:** the energy is packed into the bottom, and the top is nearly black. It sounded muddy and muffled.

![Spectrogram of the first recording, bright below 500 Hz and dark above 3 kHz](docs/sound-muddy.jpg)

**After moving the sliders:** the sound reaches all the way up. It's a different song, so some of the change is the music.

![Spectrogram of a later recording, with energy spread from bass to treble](docs/sound-balanced.jpg)

**FM static:** the same hiss at every pitch, so any dark band comes from the stereo or the room, not the song.

![Spectrogram of FM static, with a darker band near 1 kHz](docs/sound-static.jpg)

Every recording is logged with its volume and slider settings, and the page explains why the levels matter:

![The recordings list and the start of the FAQ](docs/recordings.jpg)

## Run your own copy

The website keeps nothing after you close the tab. Your own copy saves every recording.


You need Python 3 and Chrome. Nothing to install.

```bash
./start.sh
```

That's for a Mac. Anywhere else, run `python3 server.py` and open http://localhost:8643.

## Use it

1. Set the on-screen sliders and volume dial to match the real ones.
2. Put the laptop where you sit and leave it there.
3. Play a CD and press **Listen 20 seconds**.
4. Move the real sliders to the orange marks and listen again.

FM static between stations gives a steadier reading than music, because it's the same every time. Press **TUNER** on the page first.

For quiet listening, record at your usual low volume. The page compares it with your loudest recording and adds bass, since ears lose low notes first as music gets quieter.

It also helps track down odd noises. Press **I hear it!** (or H) to keep the last 6 seconds, then replay them at half speed. Tests 1 and 2 check whether the CD player or the receiver makes noise on its own.

## Recordings and privacy

Your sound is never uploaded, on the website or in your own copy. The page only loads fonts from the web.

Your own copy saves each recording in `data/` on your computer, including any talking in the room. Git ignores that folder, and the server only accepts connections from your own computer.

## Limits

- It's a guide, not a lab measurement. Laptop microphones aren't calibrated, and every song is different.
- It has been used on one stereo, in one room.
- The five bands (100, 330, 1k, 3.3k and 10k Hz) match the SX-201. For another equalizer, change `F` and the panel in `index.html`.

## Check the math

```bash
node test.mjs
```

Not affiliated with Pioneer.
