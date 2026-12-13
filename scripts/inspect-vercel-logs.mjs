// بررسی رویدادهای یک دیپلای ورسل — خطاهای runtime را چاپ می‌کند
// usage: VERCEL_TOKEN=... TEAM_ID=... node scripts/inspect-vercel-logs.mjs <deploymentId>
const TOKEN = process.env.VERCEL_TOKEN;
const TEAM = process.env.TEAM_ID;
if (!TOKEN || !TEAM) {
  console.error("need VERCEL_TOKEN and TEAM_ID env vars");
  process.exit(1);
}
const dplId = process.argv[2] || "dpl_9iBR4GvFoSb13yPtXwSY5acetwHD";

const res = await fetch(
  `https://api.vercel.com/v3/deployments/${dplId}/events?limit=200&build=0`,
  { headers: { Authorization: `Bearer ${TOKEN}` } },
);
const j = await res.json();
const evs = Array.isArray(j) ? j : j.events || [];
console.log("total events:", evs.length);

const interesting = evs.filter((e) => {
  const t = e?.payload?.text || e?.payload?.message || "";
  return (
    e?.type === "stderr" ||
    /error|Error|ERROR|Prisma|Invalid|failed|Failed/i.test(String(t))
  );
});
for (const e of interesting.slice(-15)) {
  const t = e?.payload?.text || e?.payload?.message || JSON.stringify(e.payload);
  console.log("=== [" + e.type + "]", String(t).slice(0, 900));
}
if (interesting.length === 0) console.log("no stderr/error events found");
