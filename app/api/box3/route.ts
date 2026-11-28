// Box 3: Write a letter.
// This route reads the official GOV.UK tenant guidance with the Parallel Extract API
// and pulls out the line about damp and mould deadlines, for the letter to quote.
// The letter itself is written on the page. Nothing the tenant types is sent here.

const guidanceUrl =
  "https://www.gov.uk/government/publications/awaabs-law-guidance-for-tenants-in-social-housing/awaabs-law-guidance-for-tenants-in-social-housing";
const guidanceTitle = "Awaab's Law: Guidance for tenants in social housing, GOV.UK";

// Used if Extract fails or the line can't be found. Same wording as the guidance.
const fallbackQuote =
  "significant damp and mould hazards must be investigated within 10 working days of it being reported and then must be made safe within 5 working days of the investigation finishing";

function findQuote(excerpts: string[]) {
  // Remove bold marks (**) and line breaks so the sentence can be matched in one piece.
  const text = excerpts.join(" ").replace(/\*\*/g, "").replace(/\s+/g, " ");
  const matches = text.match(/significant damp and mould hazards must be investigated within 10 working days[^.*|]*/gi);
  if (!matches) return null;
  // The guidance says it twice. The longer version includes "of the investigation finishing".
  const longest = matches.sort((a, b) => b.length - a.length)[0];
  return longest.replace(/[\s,;:]+$/, "").trim();
}

export async function POST() {
  const fallback = { quote: fallbackQuote, sourceUrl: guidanceUrl, sourceTitle: guidanceTitle, isFallback: true };

  const apiKey = process.env.PARALLEL_API_KEY;
  if (!apiKey) {
    console.error("Missing API key on the server");
    return Response.json(fallback);
  }

  // Field names copied from the Parallel playground "Get API code".
  const parallelRequest = {
    urls: [guidanceUrl],
    advanced_settings: { full_content: false, links: false },
    objective:
      "The timescales a social housing landlord must meet for damp and mould under Awaab's Law, and what the tenant should do to report it.",
    search_queries: ["damp and mould", "working days", "24 hours", "investigate", "make safe"],
  };

  try {
    const startTime = Date.now();
    const parallelResponse = await fetch("https://api.parallel.ai/v1/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey },
      body: JSON.stringify(parallelRequest),
    });
    const result = await parallelResponse.json();
    console.log(`Box 3: Extract took ${(Date.now() - startTime) / 1000}s`);

    if (!parallelResponse.ok) {
      console.error("Parallel extract error", parallelResponse.status, result);
      return Response.json(fallback);
    }

    const quote = findQuote(result?.results?.[0]?.excerpts ?? []);
    if (!quote) {
      console.error("Quote not found in Extract result, using fallback");
      return Response.json(fallback);
    }

    return Response.json({ quote, sourceUrl: guidanceUrl, sourceTitle: guidanceTitle, isFallback: false });
  } catch (error) {
    console.error("Could not reach Parallel", error);
    return Response.json(fallback);
  }
}
