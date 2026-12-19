export async function onRequest() {
  return Response.json({
    name: "MC TECHNOLOGIE",
    status: "ok",
    stage: "deployment-scaffold",
    authentication: "not-configured",
    social_oauth: "not-configured"
  }, {
    headers: { "Cache-Control": "no-store" }
  });
}
