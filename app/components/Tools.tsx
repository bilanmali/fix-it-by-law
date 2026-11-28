"use client";

// Holds the three boxes and carries answers forward between them while the page is open,
// so tenants never answer the same question twice. Nothing is saved.
//
// Box 1 -> Box 2: landlord type
// Box 1 -> Box 3: landlord type, whether they've reported it
// Box 2 -> Box 3: landlord type, landlord's name, whether they've reported it

import { useState } from "react";
import Box1 from "./Box1";
import Box2 from "./Box2";
import Box3 from "./Box3";
import type { Situation, Stage } from "@/app/lib/stage";

export type CarriedAnswers = {
  landlordType?: string;
  landlordName?: string;
  reported?: string;
  // From Box 1: dates, what the landlord has done, and the stage worked out from them.
  situation?: Situation;
  stage?: Stage;
};

// Box 1 has four answers, but Box 2 and Box 3 only cover social housing.
// "Private landlord" and "Not sure" carry nothing, so those questions stay blank.
const socialLandlordTypes = ["Council", "Housing association"];

export default function Tools() {
  const [carried, setCarried] = useState<CarriedAnswers>({});

  function handleBox1Answered(rentFrom: string, situation: Situation, stage: Stage) {
    setCarried((previous) => ({
      ...previous,
      landlordType: socialLandlordTypes.includes(rentFrom) ? rentFrom : previous.landlordType,
      reported: situation.reported,
      situation,
      stage,
    }));
  }

  function handleBox2Answered(landlordType: string, landlordName: string, reported: string) {
    setCarried((previous) => ({ ...previous, landlordType, landlordName, reported }));
  }

  return (
    <div className="space-y-10">
      <Box1 onAnswered={handleBox1Answered} />
      <Box2 carried={carried} onAnswered={handleBox2Answered} />
      <Box3 carried={carried} />
    </div>
  );
}
