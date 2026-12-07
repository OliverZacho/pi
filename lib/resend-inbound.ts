import type { Resend } from "resend";

/**
 * How long to wait for Resend to return an inbound email's full body. The
 * SDK sets no timeout of its own and takes no abort signal, so a stalled
 * response would otherwise hold an ingest run until Vercel kills it.
 */
const INBOUND_FETCH_TIMEOUT_MS = 30_000;

type InboundEmailResponse = Awaited<ReturnType<Resend["emails"]["receiving"]["get"]>>;

/**
 * `resend.emails.receiving.get` with a time limit. On timeout it resolves
 * with an error, the same shape as any other failed Resend call, so callers
 * keep their existing error handling. The abandoned request is left to
 * finish or fail on its own: the SDK gives us no way to cancel it.
 */
export async function getInboundEmail(
  resend: Resend,
  emailId: string
): Promise<InboundEmailResponse> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<InboundEmailResponse>((resolve) => {
    timer = setTimeout(
      () =>
        resolve({
          data: null,
          error: {
            name: "application_error",
            message: `Resend did not answer within ${INBOUND_FETCH_TIMEOUT_MS / 1000}s`
          }
        } as InboundEmailResponse),
      INBOUND_FETCH_TIMEOUT_MS
    );
  });
  try {
    return await Promise.race([resend.emails.receiving.get(emailId), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
