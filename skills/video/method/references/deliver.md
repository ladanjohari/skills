# Deliver

## Files in `deliver/`
- **One video the user sees.** The final is moved (not copied) from `render/` to `deliver/`, and the draft is deleted once the final exists, so only one size of the film is left anywhere. *(Ladan, 4 Dec 2026: "it shows me 2 videos ... 2 sizes, it is annoying and misleading")*
- One MP4 per cut: H.264, yuv420p, `+faststart`, 60 fps (30 fps if the platform requires it).
- `preview.png`: three key frames side by side (the start, the main move, after). The first thing to look at.
- `NOTES.md`: cuts and lengths, what the prototype fakes, what is a guess (C-level values from `STYLE.md`), open questions.

## Before it's done
- [ ] Every cut watched at full speed.
- [ ] Frame 0 is a real picture with the name caption.
- [ ] Loop cut, if made: last frame matches the first.
- [ ] Captions checked for spelling and timing.
- [ ] Captions pass [film.md](film.md): band at 60% or more, text 4% of the height on the page film, 5.6% in a social cut, 3.4% vertical, one line within 68% of the width.
- [ ] If the user will post it where caption files are accepted (video sites and social apps), write `captions.srt` from the cut's caption list too: burned-in text can't follow a viewer's caption settings. *(HIG Accessibility)*
- [ ] No copyrighted asset you can't share (fonts, wallpapers, music).
- [ ] If the video holds a platform owner's assets (system wallpaper, icons, another company's UI): the files stay local. Show them as images in the chat, not as a link.

