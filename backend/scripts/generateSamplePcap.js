import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSamplePcapBuffer } from '../src/dpi/samplePcapGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const samplesDir = path.resolve(__dirname, '..', 'samples');
const outputPath = path.join(samplesDir, 'sample_traffic.pcap');

async function main() {
  await fs.mkdir(samplesDir, { recursive: true });
  const buffer = generateSamplePcapBuffer();
  await fs.writeFile(outputPath, buffer);
  console.log(`Generated sample PCAP: ${outputPath} (${buffer.length} bytes)`);
}

main().catch((err) => {
  console.error('Failed to generate sample PCAP:', err.message);
  process.exit(1);
});
