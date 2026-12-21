import { execFileSync } from 'node:child_process';
import { glob, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The repository of the recommended voices and the commit to read them from.
 * Pass another commit as first argument to update them: `pnpm voices <commit>`.
 */
const REPOSITORY = 'https://github.com/readium/speech.git';
const COMMIT = process.argv[2] || '481d7230021e18142d205c18d3757ada747b3870';

const scriptPath = fileURLToPath(new URL(import.meta.url));
const root = resolve(scriptPath, '../..');
const voicesPath = resolve(root, 'src/voices');
const checkoutPath = await mkdtemp(join(tmpdir(), 'readium-speech-'));
const webSpeechRecommendedVoicesPath = join(checkoutPath, 'json');

execFileSync('git', ['clone', '--quiet', '--filter=blob:none', '--no-checkout', REPOSITORY, checkoutPath], {
    stdio: 'inherit',
});
execFileSync('git', ['-C', checkoutPath, 'checkout', '--quiet', COMMIT, '--', 'json'], { stdio: 'inherit' });

await rm(voicesPath, { recursive: true, force: true });
await mkdir(voicesPath, { recursive: true });

const jsonFiles = glob(join(webSpeechRecommendedVoicesPath, '*.json'));
const languages = [];
for await (const jsonFile of jsonFiles) {
    const data = JSON.parse(await readFile(jsonFile, 'utf-8'));
    const voices = data.voices
        .filter((voice) => voice.preloaded)
        .map((voice) => [
            voice.name,
            voice.language,
            voice.gender || null,
            voice.quality.includes('veryHigh')
                ? 4
                : voice.quality.includes('high')
                  ? 3
                  : voice.quality.includes('normal')
                    ? 2
                    : 1,
        ]);

    languages.push(data.language);
    await writeFile(
        join(voicesPath, `${data.language}.ts`),
        [
            "import type { Voice } from '../Voice';",
            '',
            `const data: Voice[] = ${JSON.stringify(voices, null, 4)};`,
            '',
            'export default data;',
        ].join('\n')
    );
}

await writeFile(
    join(voicesPath, 'index.ts'),
    `${languages.map((lang) => `export { default as ${lang} } from './${lang}';`).join('\n')}`
);

await rm(checkoutPath, { recursive: true, force: true });
