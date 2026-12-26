import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { POSTCARD_6X9 } from "./constants.ts";
import { makeDraftBody } from "./mailmanapi.ts";

const address = {
  addressName: "R. Okafor",
  addressLine1: "700 Poplar St",
  addressLine2: "",
  addressCountry: "US",
  addressCity: "Macon",
  addressState: "GA",
  addressZip: "31201",
};

describe("makeDraftBody", () => {
  it("sends the picture without its data: prefix, and no empty address line", () => {
    const body = makeDraftBody({
      to: { ...address, addressLine2: "Apt 4" },
      from: address,
      size: POSTCARD_6X9,
      front: "data:image/jpeg;base64,AAAA",
      message: "Hello, grandma",
    });
    const plain = {
      name: "R. Okafor",
      line1: "700 Poplar St",
      city: "Macon",
      state: "GA",
      zip: "31201",
    };
    assert.deepEqual(body, {
      product: "postcard",
      service: "first_class",
      options: { size: "6x9" },
      to: { ...plain, line2: "Apt 4" },
      from: plain,
      document: { front: { pdf_base64: "AAAA" }, back: { text: "Hello, grandma" } },
    });
  });
});
