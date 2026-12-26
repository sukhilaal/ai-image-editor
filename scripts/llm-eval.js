import { readFile, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import dotenv from 'dotenv';
import sharp from 'sharp';

const envFileArgument = process.argv.indexOf('--env-file');
if (envFileArgument !== -1 && process.argv[envFileArgument + 1]) {
  dotenv.config({ path: process.argv[envFileArgument + 1], override: false });
}

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error('Set GEMINI_API_KEY before running LLM evaluations.');

const imageModels = (process.env.GEMINI_EVAL_MODELS || `${process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image'},gemini-nano-banana-3`)
  .split(',').map((model) => model.trim()).filter(Boolean);
const judgeModel = process.env.GEMINI_EVAL_JUDGE_MODEL || 'gemini-3.5-flash-lite';
const cases = JSON.parse(await readFile(new URL('../evals/cases.json', import.meta.url), 'utf8'));
const svg = await readFile(new URL('../evals/fixtures/landscape.svg', import.meta.url));
const reference = await sharp(svg).png().toBuffer();

async function postGemini(path, body) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${path}`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error?.message || `Gemini API returned HTTP ${response.status}`;
    throw new Error(`${path} failed: ${message}`);
  }
  return data;
}

function imageFromInteraction(data) {
  const direct = data.output_image?.data;
  if (direct) return Buffer.from(direct, 'base64');
  const part = data.output?.find((item) => item.type === 'image' && item.data);
  if (part?.data) return Buffer.from(part.data, 'base64');
  for (const step of data.steps || []) {
    for (const item of step.content || []) {
      if (item.type === 'image' && item.data) return Buffer.from(item.data, 'base64');
    }
  }
  throw new Error('The image model returned no image output.');
}

async function editImage(model, item) {
  const started = performance.now();
  const data = await postGemini('interactions', {
    model,
    input: [
      { type: 'image', mime_type: 'image/png', data: reference.toString('base64') },
      { type: 'text', text: item.prompt },
    ],
    response_format: { type: 'image', mime_type: 'image/png', image_size: '1K' },
  });
  return { image: imageFromInteraction(data), latencyMs: Math.round(performance.now() - started) };
}

async function judgeModelResults(model, generated) {
  const parts = [{
    text: `You are grading an image editing benchmark. Inspect every reference and edited image pair carefully. Use integer scores from 1 to 5: 1 means the criterion failed, 2 means mostly failed, 3 means partly met, 4 means met well, and 5 means fully met with excellent execution. A high prompt_adherence means the requested edit is clearly present. A high preservation means unrelated image content and composition stayed intact. A high visual_quality means the result is coherent and free from obvious artifacts. Be strict and use each case rubric. Return one item for every case ID, in the supplied order. Do not reward an image that is missing or not an image.\nModel under evaluation: ${model}\nCases: ${JSON.stringify(cases.map(({ id, prompt, rubric }) => ({ id, prompt, rubric })))}`,
  }];
  for (let index = 0; index < cases.length; index += 1) {
    parts.push({ text: `CASE ${cases[index].id} REFERENCE IMAGE` });
    parts.push({ inline_data: { mime_type: 'image/png', data: reference.toString('base64') } });
    parts.push({ text: `CASE ${cases[index].id} EDITED IMAGE` });
    parts.push({ inline_data: { mime_type: 'image/png', data: generated[index].image.toString('base64') } });
  }
  const data = await postGemini(`models/${judgeModel}:generateContent`, {
    systemInstruction: { parts: [{ text: 'Return only valid JSON matching the supplied response schema.' }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          evaluations: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                id: { type: 'STRING' },
                prompt_adherence: { type: 'INTEGER' },
                preservation: { type: 'INTEGER' },
                visual_quality: { type: 'INTEGER' },
                notes: { type: 'STRING' },
              },
              required: ['id', 'prompt_adherence', 'preservation', 'visual_quality', 'notes'],
            },
          },
        },
        required: ['evaluations'],
      },
    },
  });
  const text = data.candidates?.[0]?.content?.parts?.find((part) => part.text)?.text;
  if (!text) throw new Error(`Judge model ${judgeModel} returned no JSON evaluation.`);
  return JSON.parse(text).evaluations;
}

function average(values) {
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2));
}

const leaderboard = [];
for (const model of imageModels) {
  console.log(`Evaluating ${model} with ${cases.length} image-edit cases...`);
  const generated = [];
  for (const item of cases) generated.push(await editImage(model, item));
  const grades = await judgeModelResults(model, generated);
  const caseResults = cases.map((item, index) => {
    const grade = grades.find((entry) => entry.id === item.id);
    if (!grade) throw new Error(`Judge omitted evaluation for ${item.id} on ${model}.`);
    for (const key of ['prompt_adherence', 'preservation', 'visual_quality']) {
      if (!Number.isInteger(grade[key]) || grade[key] < 1 || grade[key] > 5) {
        throw new Error(`Judge returned an invalid ${key} score for ${item.id}.`);
      }
    }
    return {
      id: item.id,
      promptAdherence: grade.prompt_adherence,
      preservation: grade.preservation,
      visualQuality: grade.visual_quality,
      notes: grade.notes,
      latencyMs: generated[index].latencyMs,
      score: average([grade.prompt_adherence, grade.preservation, grade.visual_quality]),
    };
  });
  const dimensions = ['promptAdherence', 'preservation', 'visualQuality'];
  const dimensionScores = Object.fromEntries(dimensions.map((dimension) => [
    dimension,
    average(caseResults.map((result) => result[dimension])),
  ]));
  const overall = average(Object.values(dimensionScores));
  leaderboard.push({
    model,
    judgeModel,
    overall,
    ...dimensionScores,
    avgLatencyMs: Math.round(average(caseResults.map((result) => result.latencyMs))),
    passed: caseResults.filter((result) => result.score >= 4).length,
    total: caseResults.length,
    cases: caseResults,
  });
  console.log(`${model}: ${overall}/5 overall, ${leaderboard.at(-1).passed}/${caseResults.length} cases >= 4/5`);
}

const report = {
  schemaVersion: 1,
  runAt: new Date().toISOString(),
  judgeModel,
  rubric: 'LLM-as-judge, 1–5 each for prompt adherence, preservation, and visual quality. A case passes at >=4/5 mean.',
  leaderboard: leaderboard.sort((a, b) => b.overall - a.overall),
};
const reportPath = new URL('../evals/latest.json', import.meta.url);
await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);

const readmeUrl = new URL('../README.md', import.meta.url);
let readme = await readFile(readmeUrl, 'utf8');
const start = '<!-- LLM-EVALS:START -->';
const end = '<!-- LLM-EVALS:END -->';
const board = [
  '| Rank | Image model | Overall / 5 | Prompt adherence | Preservation | Visual quality | Cases >= 4/5 | Avg edit time |',
  '| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...report.leaderboard.map((result, index) => `| ${index + 1} | \`${result.model}\` | **${result.overall}** | ${result.promptAdherence} | ${result.preservation} | ${result.visualQuality} | ${result.passed}/${result.total} | ${(result.avgLatencyMs / 1000).toFixed(1)}s |`),
  '',
  `Last run: ${report.runAt}. Judge: \`${judgeModel}\`. Scores come from a Gemini LLM judge over three image-edit prompts and are not human ratings.`,
].join('\n');
if (!readme.includes(start) || !readme.includes(end)) throw new Error('README leaderboard markers are missing.');
readme = readme.replace(new RegExp(`${start}[\\s\\S]*?${end}`), `${start}\n${board}\n${end}`);
await writeFile(readmeUrl, readme);
console.log(`Updated ${reportPath.pathname} and the README leaderboard.`);
