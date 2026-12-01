import { mkdir, writeFile } from 'node:fs/promises';

const circuitIds = {
  australia: 'albert_park',
  china: 'shanghai',
  japan: 'suzuka',
  miami: 'miami',
  canada: 'villeneuve',
  monaco: 'monaco',
  'barcelona-catalunya': 'catalunya',
  austria: 'red_bull_ring',
  'great-britain': 'silverstone',
  belgium: 'spa',
  hungary: 'hungaroring',
  netherlands: 'zandvoort',
  italy: 'monza',
  spain: 'madring',
  azerbaijan: 'baku',
  bahrain: 'sepang',
  singapore: 'marina_bay',
  'united-states': 'americas',
  mexico: 'rodriguez',
  brazil: 'interlagos',
  'las-vegas': 'vegas',
  qatar: 'losail',
  'united-arab-emirates': 'yas_marina',
};

const circuits = {};
const sources = [];
await mkdir('Frontend/public/circuits', { recursive: true });

function readDefinition(html, label) {
  const pattern = new RegExp(`${label}</dt><dd[^>]*>([^<]+)</dd>`);

  return html.match(pattern)?.[1] ?? null;
}

for (const [slug, circuitId] of Object.entries(circuitIds)) {
  const source = `https://www.formula1.com/en/racing/2026/${slug}`;

  try {
    const response = await fetch(source, { signal: AbortSignal.timeout(15000) });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const image = html.match(/https[^"<>\s\\)]+\/2026track[^"<>\s\\)]+detailed\.webp/)?.[0];

    if (!image) {
      throw new Error('Traçado oficial não encontrado');
    }

    const imageResponse = await fetch(image);

    if (!imageResponse.ok) {
      throw new Error(`Asset HTTP ${imageResponse.status}`);
    }

    const file = `/circuits/${circuitId}.webp`;
    await writeFile(`Frontend/public${file}`, Buffer.from(await imageResponse.arrayBuffer()));
    circuits[circuitId] = {
      image: file,
      length: readDefinition(html, 'Circuit Length'),
      laps: readDefinition(html, 'Number of Laps'),
      lapRecord: readDefinition(html, 'Fastest lap time'),
      source,
    };
    sources.push({ circuitId, file, source, image, retrievedAt: '2026-11-26' });
    console.log(`${circuitId}: OK`);
  } catch (error) {
    console.log(`${circuitId}: ${error.message}`);
  }
}

const typeDefinition = `export interface CircuitDetails {
  image: string;
  length: string | null;
  laps: string | null;
  lapRecord: string | null;
  source: string;
}
`;

await writeFile(
  'Frontend/src/app/core/models/circuits.ts',
  `${typeDefinition}\nexport const CIRCUITS: Record<string, CircuitDetails> = ${JSON.stringify(circuits, null, 2)};\n`,
);
await writeFile('Frontend/public/circuit-sources.json', JSON.stringify(sources, null, 2));
