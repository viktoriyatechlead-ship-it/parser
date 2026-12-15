const { parseResponse } = require("../vision-ocr");
const input = require("./input.json");

// Expand compact synthetic [x, y, text] entries into Vision paragraph objects.
function simulateVision({ width, paragraphs, text }) {
  const block = {
    paragraphs: paragraphs.map(([x, y, label]) => ({
      boundingBox: { vertices: [{ x, y }, { x: x + 100, y },
        { x: x + 100, y: y + 15 }, { x, y: y + 15 }] },
      words: label.split(" ").map(word => ({
        symbols: Array.from(word, text => ({ text }))
      }))
    }))
  };
  return { responses: [{ fullTextAnnotation: { text, pages: [{ width, blocks: [block] }] } }] };
}

if (require.main === module) {
  console.log(JSON.stringify(parseResponse(input.filename, simulateVision(input)), null, 2));
}
module.exports = { simulateVision };
