import { llmsFullTxt } from "../lib/llms";

// Every published page as markdown, in one file — see src/lib/llms.ts.
export async function GET() {
  return new Response(await llmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
