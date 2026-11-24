/** Runs once when the server starts: prepares the database (tables, first import) before any request. */
export async function register() {
  // Written as a direct NEXT_RUNTIME check so the MySQL driver is left out of the edge bundle.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (!process.env.DATABASE_URL) return;
    const { ready } = await import("./lib/dbSetup");
    await ready().catch((e) => console.error("[db] Setup failed — check DATABASE_URL and that MySQL is running.", e.message));
  }
}
