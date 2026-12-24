# Bundled food images

`image-manifest.json` records exact-name image references and photo sources.
`lib/data/food_image_registry.dart` is generated from that manifest by
`python tool/build_food_image_registry.py`. Run the same command with `--check`
to validate file coverage and detect a stale generated registry.

All 300 catalog dishes have a bundled image: 206 downloaded source photographs
and 94 cells from the original four finished-dish atlases. Those original
5-by-5 atlases, generated on 14 November 2026, remain unchanged. The map in
`dish_illustration.dart` documents their original cell order. Unused final
cells are never assigned to foods.

The 17 ingredient/review atlases and one meal-template atlas were generated
with the built-in ImageGen tool on 17 November 2026, then encoded as WebP for
the Android package. They cover the 153 ingredients used in recipes and all
525 named entries in the canonical food list, plus explicitly listed local
name aliases. The one blank-name source row is not assigned a guessed name.
Finished dishes use prepared-food imagery; ingredient views use ingredient
imagery. Images are illustrative and do not establish portion sizes or
nutrient values. Full prompts and cell lists are in
`tool/food_artwork_prompts.json`.

`FoodArtwork` prefers these local assets, including source photos, before an
external URL. Known foods therefore do not lose their image when an external
image host is offline. A custom meal without its own image can show the images
of its actual ingredients; unknown foods are not assigned another dish's photo.

Photo metadata retains the URLs and credits from the existing ViFoodRec
presentation catalog. Their use remains within the project's demo/research
scope. Image mappings are presentation data; food IDs, ingredient weights,
nutrition values, recipe instructions, and saved diary records are unchanged.
