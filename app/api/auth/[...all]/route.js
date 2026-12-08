async function handleAuthRequest(request, method) {
  const [{ auth }, { toNextJsHandler }] = await Promise.all([
    import("@/lib/auth.js"),
    import("better-auth/next-js"),
  ]);
  const handlers = toNextJsHandler(auth);

  return handlers[method](request);
}

export const runtime = "nodejs";
export const GET = (request) => handleAuthRequest(request, "GET");
export const POST = (request) => handleAuthRequest(request, "POST");
