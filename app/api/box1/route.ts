// Box 1: Does Awaab's Law apply to me?
// The page sends who the tenant rents from. This route adds the secret key,
// asks the Parallel Decisions API, and sends the answer back to the page.
// The key never leaves the server.

const rentFromOptions = [
  "Council",
  "Housing association",
  "Private landlord",
  "Not sure",
];

export async function POST(request: Request) {
  const apiKey = process.env.PARALLEL_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Missing API key on the server" }, { status: 500 });
  }

  // Only accept one of the four answers, so nobody can send their own text to Parallel.
  const body = await request.json().catch(() => null);
  const rentFrom = body?.rentFrom;
  if (!rentFromOptions.includes(rentFrom)) {
    return Response.json({ error: "Please choose who you rent from" }, { status: 400 });
  }

  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/London",
  });

  // Field names copied from the Parallel playground "Get API code".
  const parallelRequest = {
    mode: "fast",
    state: `As of ${today}, in England. Who the tenant rents from: ${rentFrom}. Use current official legislation and GOV.UK guidance as trusted sources.`,
    questions: {
      decision: {
        type: "choice",
        instructions: "Does Awaab's Law apply to this tenant's damp and mould complaint?",
        criteria: {
          Yes: "The landlord is a social housing provider, so Awaab's Law covers this complaint",
          No: "The landlord is a private landlord, so Awaab's Law does not cover this complaint",
          Unknown: "It is not clear whether the landlord is a social housing provider",
        },
      },
    },
  };

  try {
    const startTime = Date.now();
    const parallelResponse = await fetch("https://api.parallel.ai/v1/decisions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(parallelRequest),
    });
    const result = await parallelResponse.json();
    console.log(`Box 1: ${rentFrom} took ${(Date.now() - startTime) / 1000}s`);

    if (!parallelResponse.ok) {
      console.error("Parallel error", parallelResponse.status, result);
      return Response.json({ error: "Parallel request failed" }, { status: 502 });
    }

    const choice = result?.answers?.decision?.choice;
    if (!["Yes", "No", "Unknown"].includes(choice)) {
      console.error("Unexpected Parallel answer", result);
      return Response.json({ error: "Unexpected answer" }, { status: 502 });
    }

    // Show GOV.UK sources first, then the rest, and keep the top 3.
    const citations: { url: string; title: string }[] = result.citations ?? [];
    const isGovUk = (url: string) => url.includes("gov.uk/government") || url.includes("www.gov.uk");
    const sources = [...citations]
      .sort((a, b) => Number(isGovUk(b.url)) - Number(isGovUk(a.url)))
      .slice(0, 3)
      .map(({ url, title }) => ({ url, title }));

    return Response.json({ choice, sources });
  } catch (error) {
    console.error("Could not reach Parallel", error);
    return Response.json({ error: "Could not reach Parallel" }, { status: 502 });
  }
}
