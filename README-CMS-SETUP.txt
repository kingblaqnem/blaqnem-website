BLAQNEM WEBSITE — CMS MIGRATION PACKAGE

WHAT THIS PACKAGE DOES
- Adds Pages CMS configuration at .pages.yml.
- Moves editable releases, artist biography, gallery photos, and social/contact URLs into JSON files under content/.
- Updates the existing static website to render those JSON files while preserving its existing HTML/CSS design and sections.
- Keeps the current images/ and press/ assets and paths.

IMPORTANT DEPLOYMENT SAFETY
Do NOT upload this package to the live main branch as the first step.
The intended workflow is:
1. In GitHub, create a branch named manager-drafts from the current main branch.
2. Upload/replace the package files at the repository ROOT on manager-drafts (not inside blaqnem-website-main/).
3. Open the Pages CMS project and switch its branch selector from main to manager-drafts.
4. Confirm the CMS shows Music releases, Artist biography, Gallery photographs, and Social & contact links.
5. Test edits on manager-drafts and preview the website using a temporary preview/deployment before merging.
6. When approved, open a pull request from manager-drafts into main and merge it. GitHub Pages will then publish the approved changes from main.

The live site is currently configured to deploy main / (root). Changes on manager-drafts should not change the live website.

MANAGER ACCESS
Invite the manager as a Pages CMS collaborator (email invitation) after the branch is prepared. Do not give the manager GitHub repository write/admin access if the goal is content-only editing. The Pages CMS collaborator can edit only content/media exposed by .pages.yml, subject to the permissions available on the account/project.

APPROVAL NOTE
Pages CMS saves are Git commits to the selected branch; it does not provide a native per-edit owner-approval queue. The separate manager-drafts branch plus owner-reviewed pull request is the approval gate. Keep Pages CMS working on manager-drafts, and only merge reviewed changes to main.

CONTENT EDITING
- Music releases: content/releases.json
- Artist biography and portrait: content/profile.json
- Gallery: content/gallery.json
- Social/contact links: content/settings.json

Artwork uploads go into images/ and are stored as /images/... paths. The EPK/document library uses press/ and /press/... paths.

TESTING
Open the site through a local HTTP server or GitHub Pages preview. Do not test by double-clicking index.html because browsers may block fetch() for local JSON files. Verify featured release, discography, stream modal links, biography, gallery lightbox, social links, and EPK download.
