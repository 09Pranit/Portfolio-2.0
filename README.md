# Pranit Kumar · Portfolio

Open `index.html` directly in a modern browser. All fonts, screenshots, artwork, the résumé and Home Sweet Build are local. The website has no build step, API keys, tracking or server dependencies. External profiles and live demos need an internet connection.

## Signal Express

Choose **Ride the train** to start a one-pass tour from Amritsar through seven projects. Scrolling to Projects independently leaves the train at the current stop. Swipe, use the arrow keys or select a numbered stop to take control. Select the scene to open the case study. **Save postcard** exports that stop as a 1600 × 1000 PNG.

Train sounds are off initially. The pause button freezes the scene. Reduced motion starts with still illustrations and manual travel. **View project list** on the home screen goes straight to the index. The gallery displays project screenshots and artwork.

## Sharing the site

`Pranit-Kumar-Portfolio.zip` contains just the public website with `index.html` at the root. Extract it and publish the contents on a static host. Keep the folder structure intact. The archive excludes development tools, source fonts and working files.

The site has no assigned public address. After choosing one, set the `og:image` value in `index.html` to the full public URL of `assets/preview.jpg` for social networks that require an absolute image URL. Rebuild the ZIP after any edits.

The separate `output/Pranit-Kumar-Project-Tour.mp4` is a silent 21-second video in 4∶5 format. `output/Pranit-Kumar-Postcards.zip` contains all seven illustrated cards. Both can be shared independently of the site. The video and full-size postcards stay outside the site archive.

On a web server, opening a project updates the address bar. Use **Copy link** on HTTPS or copy the address directly. Its fragment will be one of the following.

| Project | URL fragment |
| --- | --- |
| Smriva | `#project-smriva` |
| LunarGrid | `#project-lunargrid` |
| UdyamSakhi | `#project-udyam` |
| JARVIS | `#project-jarvis` |
| FoodBridge | `#project-foodbridge` |
| ESP32 Robot | `#project-robot` |
| Home Sweet Build | `#project-house` |

## Editing

- Change the introduction, availability, contact details, education, skills and page metadata in `index.html`. The no-script project list is there too.
- Update project descriptions, screenshots and links in `projects.js`. The train, gallery, index and project dialogs all use the same data.
- `express.js` draws all seven landscapes, the locomotive and signs. Keep the station names, scenes and video captions in project order. `railway.js` handles the journey, motion preferences, sounds and postcard export. `railway.css` styles the ticket, train and controls.
- `styles.css` controls layout, motion, the light palette and the mobile breakpoints. `main.js` handles the navigation, gallery, deep links, demonstrations and email copying.
- Edit `tools/resume_content.py` to update both résumé formats. Run `python tools/resume.py` with ReportLab to rebuild the public PDF, then `python tools/resume_word.py` with python-docx to refresh the editable Word copy in `output/doc/`. The Word copy stays outside the public ZIP. Changes made directly in Word won't update the PDF.
- The availability statement assumes an interest in software internships. The opening portrait is an AI-assisted studio treatment of Pranit’s previous profile photo. The group photo is from his workshop files. Review both before public distribution.
- Contact uses the email address from the earlier portfolio. There is no public form or message database.

## Local checks

Run `node tools/check.cjs` with `linkedom`, `postcss` and `@napi-rs/canvas` available to Node. It tests the site with an in-memory DOM, simulated timing, clipboard, history, dialogs and local storage. It renders all seven landscapes and checks the tour, reduced motion, project navigation, and the first frame and save operation of the included game. Browser layout still needs a visual check.

Run `node tools/social.cjs` with `@napi-rs/canvas` to refresh the social preview and postcards. Add `--video` to rebuild the video with FFmpeg and libx264. Set the `FFMPEG` environment variable to the executable path if it is outside your PATH.

Run `python tools/package.py` to rebuild and verify the static ZIP and the postcard collection. The script checks each file against its source and excludes the tools directory.

## References and assets

The choice between a journey and a quick index was inspired by [Alessio Biscotto](https://alessiobiscotto.com/). The pixel-art railway, Amritsar waterfront and seven project stops were drawn in code for this portfolio.

The [Instagram reel](https://www.instagram.com/reel/DexTHhNTeh0/) informed the layered typography, portrait reveal, dimensional gallery and large closing invitation. [Brittany Chiang](https://brittanychiang.com/) and [Dennis Snellenberg](https://dennissnellenberg.com/) informed the project summaries and direct navigation. The small hands-on demonstrations take inspiration from the interactive approach of [Bruno Simon](https://bruno-simon.com/). The code, layout and portfolio content are specific to Pranit.

Project screenshots and game files come from Pranit’s previous work. The lunar image shows [Tycho crater](https://science.nasa.gov/image-detail/amf-cc06843a-5b68-4cb4-9119-c62e383b54fa/) from LROC WAC, credited to NASA, GSFC and Arizona State University. The onsite alignment slider illustrates a shift of one photo. The linked public LunarGrid demo labels its simulated metrics. Geist and Geist Mono are bundled with their SIL Open Font Licenses.
