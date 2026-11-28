// Box 2: Who to contact.
// The page sends the borough, landlord, and the tenant's stage from Box 1. This route adds the
// secret key, asks the Parallel Task API to find the contacts in the right order for that stage,
// and sends them back. The key never leaves the server.

import { londonBoroughs, councilName } from "@/app/lib/londonBoroughs";

const landlordTypes = ["Council", "Housing association"];
const reportedOptions = ["Yes, I've reported it", "Not yet"];

// The Housing Ombudsman doesn't accept new complaints by email, so we never show their email address.
const ombudsmanNote =
  "The Housing Ombudsman does not accept new complaints by email, so do not list an email address for them.";

export async function POST(request: Request) {
  const apiKey = process.env.PARALLEL_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Missing API key on the server" }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  const borough = body?.borough;
  const landlordType = body?.landlordType;

  if (!londonBoroughs.includes(borough)) {
    return Response.json({ error: "Please choose your borough" }, { status: 400 });
  }
  if (!landlordTypes.includes(landlordType)) {
    return Response.json({ error: "Please choose your landlord type" }, { status: 400 });
  }

  // Council tenants: the landlord is the borough's council.
  // Housing association tenants: the name comes from the dropdown or the "Other" box.
  // Typed names are tidied up and kept short, so the box can't be used to send long text to Parallel.
  const landlordName =
    landlordType === "Council"
      ? councilName(borough)
      : String(body?.landlordName ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  if (!landlordName) {
    return Response.json({ error: "Please tell us your housing association" }, { status: 400 });
  }
  const reported = body?.reported;
  if (!reportedOptions.includes(reported)) {
    return Response.json({ error: "Please tell us if you've told your landlord yet" }, { status: 400 });
  }
  const hasReported = reported === "Yes, I've reported it";

  // The stage from Box 1, if they answered it. Only known values are accepted, and the deadline
  // must look like "Wednesday 9 December 2026", so nothing else can be slipped into the question.
  const stageKinds = ["notReported", "emergency", "clockRunning", "deadlineMissed"];
  const stageKind = stageKinds.includes(body?.stageKind) ? body.stageKind : hasReported ? "reported" : "notReported";
  const deadline = /^[A-Za-z]+ \d{1,2} [A-Za-z]+ \d{4}$/.test(body?.deadline ?? "") ? body.deadline : "";
  const ifNothingBy = deadline ? `if nothing has happened by ${deadline}` : "if repairs are not done in time";

  const tenant = `A social housing tenant in ${borough}, London rents from ${landlordName} (a ${landlordType.toLowerCase()}). They have damp and mould`;
  const steps: Record<string, { situation: string; order: string }> = {
    notReported: {
      situation: "and have not reported it yet.",
      order: "1) their landlord's repairs team, to report it, 2) their landlord's complaints team, if repairs are not done, 3) the Housing Ombudsman, if the complaint is not resolved",
    },
    emergency: {
      situation: "and someone in the home may be in danger right now, so it may be an emergency hazard.",
      order: "1) their landlord's emergency repairs line, including out of hours, 2) their landlord's complaints team, if the home is not made safe within 24 hours, 3) the Housing Ombudsman, if the complaint is not resolved",
    },
    clockRunning: {
      situation: "and have already reported it. Their landlord is still within the legal deadline.",
      order: `1) their landlord's repairs team, to chase the report, 2) their landlord's complaints team, ${ifNothingBy}, 3) the Housing Ombudsman, if the complaint is not resolved`,
    },
    deadlineMissed: {
      situation: `and reported it, but their landlord has missed a legal deadline${deadline ? ` (${deadline})` : ""}. They want to complain.`,
      order: `1) their landlord's complaints team, 2) the Housing Ombudsman, 3) free legal advice for housing problems in ${borough}, such as a local law centre`,
    },
    reported: {
      situation: "and have already reported it, and want to complain.",
      order: "1) their landlord's complaints team, 2) the Housing Ombudsman",
    },
  };
  const { situation, order } = steps[stageKind];
  const input = `${tenant} ${situation} List who they should contact, in this order: ${order}. Use the organisation's own official website for contact details. ${ombudsmanNote}`;
  const contactsDescription = `Who the tenant should contact, in this order: ${order}.`;

  // Field names copied from the Parallel playground "Get API code".
  const parallelRequest = {
    input,
    processor: "base-fast",
    task_spec: {
      input_schema: {
        type: "text",
        description: "The user request to execute.",
      },
      output_schema: {
        type: "json",
        json_schema: {
          type: "object",
          properties: {
            contacts: {
              type: "array",
              description: contactsDescription,
              items: {
                type: "object",
                properties: {
                  stepOrder: { type: "string", description: stageKind === "reported" ? "1 or 2" : "1, 2 or 3" },
                  organisationName: {
                    type: "string",
                    description: "Official name of the organisation or team",
                  },
                  whatTheyDo: {
                    type: "string",
                    description: "1 to 2 sentences on what they do at this stage",
                  },
                  howToContact: {
                    type: "string",
                    description: "Phone, email or complaints form. If unavailable, say Unavailable",
                  },
                  website: { type: "string", description: "Official web page for this contact" },
                },
                required: ["stepOrder", "organisationName", "whatTheyDo", "howToContact", "website"],
              },
            },
          },
          required: ["contacts"],
        },
      },
    },
  };

  try {
    const startTime = Date.now();
    const headers = { "Content-Type": "application/json", "x-api-key": apiKey };

    // Step 1: start the task.
    const runResponse = await fetch("https://api.parallel.ai/v1/tasks/runs", {
      method: "POST",
      headers,
      body: JSON.stringify(parallelRequest),
    });
    const run = await runResponse.json();
    if (!runResponse.ok || !run?.run_id) {
      console.error("Parallel task start error", runResponse.status, run);
      return Response.json({ error: "Parallel request failed" }, { status: 502 });
    }

    // Step 2: wait for the result.
    const resultResponse = await fetch(`https://api.parallel.ai/v1/tasks/runs/${run.run_id}/result`, {
      headers,
    });
    const result = await resultResponse.json();
    const secondsTaken = (Date.now() - startTime) / 1000;
    console.log(`Box 2: ${landlordName} in ${borough} took ${secondsTaken}s`);

    if (!resultResponse.ok) {
      console.error("Parallel task result error", resultResponse.status, result);
      return Response.json({ error: "Parallel request failed" }, { status: 502 });
    }

    type Contact = {
      stepOrder: string;
      organisationName: string;
      whatTheyDo: string;
      howToContact: string;
      website: string;
    };
    const contacts: Contact[] = result?.output?.content?.contacts ?? [];
    if (contacts.length === 0) {
      console.error("No contacts in Parallel result", result);
      return Response.json({ error: "No contacts found" }, { status: 502 });
    }

    // Keep Parallel's steps in order, whatever order it sent them in.
    contacts.sort((a, b) => Number(a.stepOrder) - Number(b.stepOrder));

    // Tidy Parallel's wording before the tenant sees it.
    for (const field of ["organisationName", "whatTheyDo", "howToContact"] as const) {
      for (const contact of contacts) {
        contact[field] = contact[field]
          // A dash between times ("8:30am", dash, "5pm") becomes "to". Other dashes become commas. House style: no dashes.
          .replace(/(\d(?:am|pm)?)\s*[\u2013\u2014]\s*(\d)/gi, "$1 to $2")
          .replace(/\s*[\u2013\u2014]\s*/g, ", ")
          // Parallel sometimes repeats our email instruction back. The tenant doesn't need it.
          .replace(/\s*No email address[^.]*\.?/gi, "");
      }
    }

    // Safety net: remove the Ombudsman's email even if Parallel lists it.
    for (const contact of contacts) {
      contact.howToContact = contact.howToContact
        .replace(/[;,]?\s*(e-?mail:?\s*)?info@housing-ombudsman\.org\.uk\s*[;,]?/gi, "; ")
        .replace(/\s*;(\s*;)+\s*/g, "; ")
        .replace(/\s{2,}/g, " ")
        .replace(/^[;,\s]+|[;,\s]+$/g, "");
    }

    return Response.json({ contacts });
  } catch (error) {
    console.error("Could not reach Parallel", error);
    return Response.json({ error: "Could not reach Parallel" }, { status: 502 });
  }
}
