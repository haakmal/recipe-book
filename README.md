# The recipe book — Recipe Book 01

A fresh Knott 04.14.1 project for an everyday recipe collection. No dependencies, external fonts, photos, credentials, Git history or Boardgame Shelf theme are included. The public site uses a light cream, sage, peach, butter and lavender palette, with responsive recipe cards and a two-column recipe layout. Workbench keeps Knott's established interface.

## Start locally

Extract the starter to a new folder, not over an existing project. From the project root, use Node 24:

```sh
nvm use
node -v
npm run check
npm run publish:site
npm run dev -- --dir dist
```

Open the local URL printed by the server. Visit a recipe page to test the ingredient checklist, linked method and serving controls. Stop the server with Ctrl+C. To edit the source collection in Workbench, use `npm run dev` (without `--dir dist`) and visit `/knott/`. The source homepage supports live collection bindings, but the clean recipe detail routes need a built site. A local Workbench save is a browser draft, not a write to the source folder; use the existing GitHub connection and Publish, or edit the YAML files directly. Rebuild from committed/source files to inspect static output. Never edit `dist/`.

## Publish your own repository

Create a new, empty GitHub repository. Do not initialise the remote with another README or licence. Then, from this new local project folder:

```sh
git init -b main
git add .
git commit -m "Recipe Book 01 - Knott 04.14.1"
git remote add origin YOUR_NEW_REPOSITORY_URL
git push -u origin main
```

Replace the remote placeholder with your actual HTTPS or SSH URL. In GitHub, choose **Settings → Pages → Build and deployment → GitHub Actions**. The included workflow publishes the site on main. If the initial workflow failed because Pages was not enabled, rerun it after changing the setting. Open the deployed site and `/knott/`, connect your repository there, and use the documented draft/commit/publish workflow. No tokens are included. See `docs/?guide=publishing` and the handbook for setup, permissions, and troubleshooting. The site is public if published publicly; do not store private data or secrets in YAML or a theme.

## Content

- **Recipes**: title, introduction, category, total minutes, servings, optional image, ingredients, method and kitchen notes.
- **Ingredients**: reusable ingredient names and categories. Ingredient pages are disabled. Add new names here, then select them in a recipe item.
- **Ingredients (recipe Field)**: a Structured list with stable item IDs, ingredient Reference, numeric quantity, selectable unit, optional preparation and a Boolean scaling flag. Add items with descriptive IDs such as `butter-batter` and `butter-pan`; two items can reference the same ingredient.
- **Method and notes**: Markdown with Internal Field references enabled. `[[ingredients.id=flour]]` resolves the formatted item; `[[ingredients.id=flour.quantity]]` resolves only the amount. `[[servings]]` resolves the current recipe's servings. Insert reference in the Markdown toolbar is available. A missing reference blocks saving/publishing. See `docs/structured-content.md`.

Change the item presentation pattern in the Ingredients Field to choose word order. Blank optional values are omitted from joined text, but literal punctuation and wording are not rewritten. Use subfield references for context-specific wording. The starter includes three illustrative recipes and fifteen ingredients; quantities can be edited to suit your recipes. Add your own photographs to `fabric/media/` and set Image paths; cards work without images.

## Theme

`fabric/themes/recipe-book/` contains the collection/detail templates, stylesheet, theme contract, and a small read-only controller. The root homepage is authored HTML. The other installed themes are Index, Editorial and Table. Switching the active theme affects generated collection/detail templates; the authored homepage is not rewritten. Recipe Book templates assume the supplied Recipes schema; if publishing other Strings, adapt those templates or use a default theme.

Search, category, maximum time and recipe picker are existing saved Weaves on the same Thread. The picker honours the filters. The ingredient checklist and serving count are page-local, temporary interactions, not saved edits. Numeric quantities scale proportionally, using up to six significant digits; nonnumeric and explicitly non-scalable items remain unchanged. There is no automatic unit conversion, fraction formatting, pluralisation or cooking-time recalculation. Adjust baking tin size, cooking time and seasoning independently. Static recipe content is usable without JavaScript; the optional controls require JavaScript. No image service or backend is needed.

The Knott handbook and its boardgame-based technical examples remain intact, including isolated regression fixtures. The starter has no boardgame content in its live project data. See `docs/handbook/start.md`, `docs/structured-content.md` and `knott/updates/04.14.1.md`.

## Checks and maintenance

Run `npm run check` after changes. Build with `npm run publish:site` to validate the actual collection. Keep changes in Git, update core using checked overlays, and preserve theme files, schema, content and settings. Automated checks for this starter used Node 22.16.0; the supported local target is Node 24. Actual desktop/mobile browser rendering and GitHub deployment remain to be verified locally.
