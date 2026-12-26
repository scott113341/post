import type { Address, PostcardSize } from "./types.ts";

/**
 * MailmanAPI needs no account or key: it answers with a page where the person
 * checks the finished card and pays by card. Nothing is mailed before that.
 * https://mailmanapi.com/developers
 */
const MAILMANAPI = "https://mailmanapi.com/v1";

async function call<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(MAILMANAPI + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify(body),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(`${answer.error.message} ${answer.error.fix}`);
  return answer as T;
}

/** The price of one card, in dollars. */
export async function quotePostcard(size: PostcardSize): Promise<number> {
  const quote = await call<{ total_cents: number }>("/quotes", {
    product: "postcard",
    service: "first_class",
    options: { size: size.name },
  });
  return quote.total_cents / 100;
}

function toMailmanAddress(address: Address) {
  return {
    name: address.addressName,
    line1: address.addressLine1,
    ...(address.addressLine2 && { line2: address.addressLine2 }),
    city: address.addressCity,
    state: address.addressState,
    zip: address.addressZip,
  };
}

export interface DraftParams {
  to: Address;
  from: Address;
  size: PostcardSize;
  /** A `data:` URL of the picture side. */
  front: string;
  message: string;
}

export function makeDraftBody({ to, from, size, front, message }: DraftParams) {
  return {
    product: "postcard",
    service: "first_class",
    options: { size: size.name },
    to: toMailmanAddress(to),
    from: toMailmanAddress(from),
    document: {
      front: { pdf_base64: front.slice(front.indexOf(",") + 1) },
      back: { text: message },
    },
  };
}

/** Makes a free draft. Returns the page where the person checks it and pays. */
export async function draftPostcard(params: DraftParams): Promise<string> {
  const draft = await call<{ approval_url: string }>(
    "/mail?ref=post-postcards",
    makeDraftBody(params),
  );
  return draft.approval_url;
}
