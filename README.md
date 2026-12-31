# Pranit Kumar · Portfolio

[Open portfolio](https://portfolio-20-rho-six.vercel.app/) · [Project studio](https://portfolio-20-rho-six.vercel.app/studio.html) · [Résumé](https://portfolio-20-rho-six.vercel.app/output/pdf/Pranit-Kumar-Resume.pdf)

A personal website with a photographic portrait that converts into a live dot pattern. Motion respects the system setting and can be paused. The four featured projects link to case studies. The project index searches the seven core projects and new work by name, description or technology.

## Add a project

1. Open **Project studio** in the footer. Paste a public GitHub repository URL or a live site link. Edit the suggested project name, optional second link, summary and technologies.
2. Select **Continue to GitHub**. Check that you are signed in as **09Pranit** and select **Create** on the prefilled public issue. Only enter details that belong in public. Never paste login details, keys or private preview URLs.
3. Return to Studio for confirmation. Open the portfolio to see the new entry above the featured work and in the index. Visitors on an already open page will see the change on refresh or during the next periodic check.

To edit, use **Manage on GitHub** under Published entries and edit the issue's title or description. Keep the [Portfolio] prefix, field names and HTML comment. Close the issue to unpublish and reopen it to restore the entry. Issues and their history remain public. Publishing requires neither a new Vercel deployment nor a token stored on the site.

The form is a public editor for drafting links. Only open entries created by GitHub account ID 262949483 count. The site reads public issue data from the GitHub API, ignores pull requests and other accounts, and renders user fields as text. The newest entry is highlighted. The original seven case studies and links stay available if GitHub is offline. On API errors, previously viewed visitors may see cached entries. Use **Refresh** in Studio when the connection recovers.

## Files and hosting

- Serve the files at the repository root as a static website. Production follows the main branch on Vercel. Keep the assets and output/pdf directories in place.
- Edit the bio, education and credentials in index.html and the seven editorial case studies in projects.js. Their deep links use the project ID, for example #project-smriva. New entries use #project-log- plus the GitHub issue number.
- signal.js draws the portrait animation. feed.js reads and validates the new project entries. studio.html and studio.js manage the form, public GitHub metadata and preview.
- The local Desktop workspace includes the private tools directory for rebuilding documents, running tests and exporting the public ZIP. Run node tools/check.cjs with linkedom, postcss and @napi-rs/canvas, followed by python tools/package.py. The Word copy and local tools stay out of the public site.

## Art and credits

The portrait is an AI-assisted treatment of Pranit's earlier photograph. The campus photo and project screenshots come from his own work. The ESP32 cover is a concept render. The mountain backdrop is an illustration. The lunar image shows [Tycho crater](https://science.nasa.gov/image-detail/amf-cc06843a-5b68-4cb4-9119-c62e383b54fa/) from LROC WAC, credited to NASA, GSFC and Arizona State University. The lunar comparison illustrates a shift of one image. The demo uses simulated matches.

Geist, Geist Mono and Instrument Serif are bundled with their SIL Open Font Licenses. Editorial and interactive references include the [Awwwards portfolio directory](https://www.awwwards.com/websites/portfolio/), [Geoffrey Heckmann](https://www.awwwards.com/sites/geoffrey-heckmann), [Yogi Suria](https://www.awwwards.com/sites/yogi-suria-one-thread) and [Anish Soni](https://www.awwwards.com/sites/anish-soni-portfolio).

