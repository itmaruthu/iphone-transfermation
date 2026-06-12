const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'ezgif-6ce1773cf4dd75c6-jpg', 'ezgif-frame-001.jpg');
const buffer = fs.readFileSync(filePath);

let i = 0;
if (buffer[i] === 0xFF && buffer[i+1] === 0xD8) {
  i += 2;
  while (i < buffer.length) {
    if (buffer[i] === 0xFF) {
      const marker = buffer[i+1];
      if (marker === 0xC0 || marker === 0xC2) { // SOF0 or SOF2
        const height = buffer[i+5] * 256 + buffer[i+6];
        const width = buffer[i+7] * 256 + buffer[i+8];
        console.log(`Dimensions: ${width}x${height}`);
        break;
      } else {
        const length = buffer[i+2] * 256 + buffer[i+3];
        i += 2 + length;
      }
    } else {
      i++;
    }
  }
} else {
  console.log('Not a valid JPEG');
}
