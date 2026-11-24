// راه‌اندازی PostgreSQL محلی برای بازتولید خطای production
// usage: node /home/z/my-project/scripts/run-local-pg.mjs
import EmbeddedPostgres from "/tmp/pgtest/node_modules/embedded-postgres/dist/index.js";

const pg = new EmbeddedPostgres({
  databaseDir: "/tmp/pgtest/data",
  user: "postgres",
  password: "postgres",
  port: 5433,
  persistent: false,
});

async function main() {
  try {
    await pg.initialise();
  } catch (e) {
    if (!/already initialized/i.test(String(e))) throw e;
  }
  try {
    await pg.start();
  } catch (e) {
    if (!/already/i.test(String(e))) throw e;
  }
  try {
    await pg.createDatabase("peyda");
  } catch (e) {
    console.log("createDatabase:", String(e).slice(0, 100));
  }
  console.log("PG READY on port 5433");
  await new Promise(() => {});
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
