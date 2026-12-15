# BreedWorld Pedigree Parser

Convert Russian-language ZooPortal dog pedigree screenshots into a spreadsheet for human review. The Node.js CLI sends PNGs to Google Cloud Vision, reads the profile labels and uses text positions to reconstruct up to three generations of ancestors.

A missing ancestor matters. If a card says “Мать не указана” (dam unknown), the parser leaves that slot blank so the next name stays on the correct branch of the tree.

## Try it offline

Use Node.js 20 or later. The example and tests need no dependencies, credentials, database or network access.

```sh
git clone https://github.com/viktoriyatechlead-ship-it/parser.git
cd parser
npm run example
npm test
```

The [synthetic input](examples/input.json) describes a fictional card using text and paragraph coordinates in pixels. The [demo](examples/demo.js) converts each `[x, y, text]` tuple to a mock Vision paragraph and runs the same parser as the CLI. Compare the result with the [expected JSON](examples/output.json).

| Position on the card | Spreadsheet column | Example value |
| --- | --- | --- |
| Screenshot filename without extension | `dogName` | MOONLIGHT ECHO |
| Father | `sire` | NORTH WIND |
| Mother | `dam` | SILVER LEAF |
| Father's father | `grandSireS` | AMBER SKY |
| Father's mother | `grandDamS` | *(blank)* |
| Mother's father | `grandSireD` | WINTER STAR |

Missing ancestor fields are omitted from JSON and exported as empty cells.

## Process screenshots

1. Install the workbook dependency with `npm install`.
2. Enable Google Cloud Vision in your project. Supply a restricted key through the `GOOGLE_VISION_API_KEY` environment variable using your shell or secret manager.
3. Put one PNG per dog in a local directory. Name each file after the dog, for example `MOONLIGHT ECHO.png`.
4. Run the CLI from the repository root.

```sh
npm run parse -- --dir ./screenshots --output ./pedigrees.xlsx --concurrency 2
```

**Privacy and costs.** The CLI uploads each unprocessed screenshot to Google Cloud Vision. API charges may apply. Only process images you have permission to share with that service. Screenshots and workbooks may contain owner and breeder information. Keep them out of Git and issue reports.

| Option | Default | Purpose |
| --- | --- | --- |
| `--dir` | `../screenshots/all` | Directory of PNG files, scanned without recursion |
| `--output` | `../screenshots/pedigrees_vision.xlsx` | Workbook path in an existing directory |
| `--concurrency` | `5` | Maximum number of simultaneous requests |

The default paths are relative to the script. Explicit paths are relative to your working directory. Use a separate workbook per directory. On rerun, the CLI skips filenames already in the first sheet. Use a new output path after replacing an image or changing the layout. Only resume from a trusted workbook you generated yourself.

## Review the results

The **Pedigrees** sheet has 24 columns. Ten identify the file and profile, followed by two parents, four grandparents and eight great-grandparents. In ancestor suffixes, `S` follows the sire and `D` follows the dam. For example, `ggDamSD` is the mother of the sire's dam.

The parser uses Russian labels, uppercase name heuristics and a three-column chart. It sorts names by vertical position within each column. Cropping, zoom changes or missing OCR paragraphs can shift relationships. If only one parent is recognized without a placeholder, the parser assumes it is the sire. Check ambiguous names, registration numbers and empty slots against the original image before importing.

## Optional database scripts

The standalone CLI ends at XLSX. The TypeScript scripts depend on the BreedWorld Prisma schema, generated client and database adapters, which are outside this repository.

- [import-vision.ts](import-vision.ts) imports reviewed CSV rows and links ancestors.
- [fix-dirty-names.ts](fix-dirty-names.ts) edits names in existing records.
- [cleanup-false-links.ts](cleanup-false-links.ts) can remove existing relationships.

**Back up the database and test on a copy first.** Import and cleanup have different default CSV paths. Always pass the exact same reviewed CSV explicitly to both scripts. An older or incomplete CSV can cause cleanup to delete valid links. Skip cleanup if you cannot verify the source.

## Reporting an extraction error

Include the expected field, the observed value and a fictional example in the format of [input.json](examples/input.json). A regression test in [test/parser.test.js](test/parser.test.js) can reproduce the problem without uploading a real pedigree.

## License

[MIT](LICENSE) © 2026 viktoriyatechlead-ship-it. The license covers this repository's code. It does not grant rights to third-party images or data.
