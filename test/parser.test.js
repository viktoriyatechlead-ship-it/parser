const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { parseResponse, HEADER, cleanName } = require("../vision-ocr");
const { simulateVision } = require("../examples/demo");
const input = require("../examples/input.json");
const expected = require("../examples/output.json");
const parse = paragraphs => parseResponse(input.filename, simulateVision({ ...input, paragraphs }));

test("the documented example matches the parser and workbook schema", () => {
  assert.deepEqual(parse(input.paragraphs), expected);
  assert.equal(new Set(HEADER).size, 24);
  for (const key of Object.keys(expected)) assert.ok(HEADER.includes(key));
});
test("vertical position determines order even when Vision returns blocks out of order", () => {
  assert.deepEqual(parse([...input.paragraphs].reverse()), expected);
});
test("an unknown sire does not move the dam into the sire slot", () => {
  const row = parse([[300, 450, "Отец не указан"], [300, 600, "SILVER LEAF"]]);
  assert.equal(row.sire, undefined);
  assert.equal(row.dam, "SILVER LEAF");
});
test("an unknown dam stays blank", () => {
  const row = parse([[300, 450, "NORTH WIND"], [300, 600, "Мать не указана"]]);
  assert.equal(row.sire, "NORTH WIND");
  assert.equal(row.dam, undefined);
});
test("missing grandparents preserve the next branch", () => {
  const row = parse(input.paragraphs);
  assert.equal(row.grandDamS, undefined);
  assert.equal(row.grandSireD, "WINTER STAR");
});
test("plain OCR text works without bounding boxes", () => {
  const row = parseResponse("ECHO.PNG", { responses: [{ textAnnotations: [{ description: "Пол\nКобель" }] }] });
  assert.equal(row.sex, "Кобель");
  assert.equal(row.dogName, "ECHO");
  assert.equal(row.sire, undefined);
});
test("remove registration suffix and redundant spaces", () => {
  assert.equal(cleanName("«NORTH   WIND» RKF 123456"), "NORTH WIND");
});
test("Vision errors cannot silently become completed rows", () => {
  assert.throws(() => parseResponse("x.png", { responses: [{ error: {} }] }), /Vision/);
});
test("CLI fails before reading screenshots when no API key is configured", () => {
  const result = spawnSync(process.execPath, [require.resolve("../vision-ocr")],
    { env: { GOOGLE_VISION_API_KEY: "" }, encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /GOOGLE_VISION_API_KEY/);
});
