import { llmsTxt } from "../lib/llms";

// https://llmstxt.org — see src/lib/llms.ts.
export async function GET() {
  return new Response(await llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
