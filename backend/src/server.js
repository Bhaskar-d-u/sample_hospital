const { initializeDatabase, pool } = require("./config/database");
const PORT = Number(process.env.PORT) || 3000;

async function start() {
  await initializeDatabase();
  const app = require("./app");
  app.listen(PORT, () => {
    console.log(`CarePoint API is running at http://localhost:${PORT}`);
  });
}

start().catch(async (error) => {
  console.error(`CarePoint backend could not start: ${error.message}`);
  if (pool) await pool.end();
  process.exitCode = 1;
});
