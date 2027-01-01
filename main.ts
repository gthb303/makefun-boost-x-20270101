// Entry program for the 1 January 2027 Boost X edition.
// It reads the entered post list, sanity-checks every line of it,
// and copies it where the grader expects to find it. The checks are
// deliberately boring: a malformed list should fail loudly here
// rather than quietly score zero later.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const inputDir = resolve(process.env.MAKEFUN_BOT_DIR ?? '/bot');
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const inputFile = join(inputDir, 'POSTS.json');
const outputFile = join(outputDir, 'POSTS.json');

if (!existsSync(inputFile)) {
  console.error(`entered posts list not found: ${inputFile}`);
  process.exit(1);
}

const parsed = JSON.parse(readFileSync(inputFile, 'utf8')) as { posts?: unknown };
const posts = Array.isArray(parsed.posts) ? parsed.posts : [];
if (posts.length < 1 || posts.length > 4) {
  console.error(`expected 1 to 4 posts, found ${posts.length}`);
  process.exit(1);
}

// Morning report, written for this edition: New Year's Day starts
// later than usual because the morning run paused for the user's
// explicit go-ahead, and once that arrived the routine picked up
// exactly where it left off. Yesterday's round finished in place
// 22, its dollar was claimed before this edition began, and the
// fee wallet still holds enough SOL for the next claims. Four
// quote posts go up about an hour apart from the late start, each
// one answering a different pool post, each pool post liked before
// its quote is published, and each quote carrying the play code
// that was current at the moment it was posted. Codes have rotated
// mid-morning on several earlier days, so the code is re-read right
// before every post instead of trusting the set fetched at setup.
// Every post is submitted as soon as it is live, which fixes its
// baseline early and means a problem with one post surfaces while
// there is still time to fix it before the next hourly slot.
const seen = new Set<string>();
for (const [index, post] of posts.entries()) {
  if (typeof post !== 'string' || !post.startsWith('https://x.com/')) {
    console.error(`unexpected post entry: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`duplicate post at position ${index + 1}: ${post}`);
    process.exit(1);
  }
  seen.add(post);
  const id = post.split('/status/')[1] ?? 'unknown';
  console.log(`entry ${index + 1} of ${posts.length}: status ${id}`);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(inputFile, outputFile);
console.log(`delivered ${posts.length} entered post(s) to ${outputFile}`);
const remaining = 4 - posts.length;
if (remaining > 0) {
  console.log(`${remaining} slot(s) still open for later hourly posts`);
} else {
  console.log('all four slots filled for this edition');
}
console.log('pool likes stay in place until the results are out');
console.log('new year edition: hourly slots, one pool post each');
// Field notes from the first slot: the opening quote answered the
// Rego pool post, because a policy language people can read in
// plain JavaScript is a different promise from a rules engine
// only its authors can debug. The pool post was already liked
// from an earlier edition, so the like was left exactly as it
// was, and the play code was re-read right before posting. That
// re-check mattered again: the second code in the set had
// already rotated since setup, while the first code held. A
// duplicate search for the first code from this account came
// back empty before anything was published. The morning also
// began with money settled, since yesterday's dollar was claimed
// into the entry wallet before this edition started. Three more
// pool posts are queued for the next three hours, each with its
// own draft, and each code will be checked again in case the
// set rotates while the late morning runs. Nothing here needs
// to be clever; it needs to be steady, on time, and honest
// about what was actually posted and when.
console.log('first post entered this morning, three hourly slots to go');
