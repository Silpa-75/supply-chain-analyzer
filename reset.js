const neo4j = require('neo4j-driver');

// Hardcoding credentials to bypass .env overrides
const URI = "bolt://db-373eca5c.databases.cognodb.com:7687";
const USER = "cognodb";
const PASSWORD = "dac23addd85779c67d76cb3ce0d1e0d9";

// Use 'ENCRYPTION_ON' or 'ENCRYPTION_OFF' string flags directly
const driver = neo4j.driver(
  URI,
  neo4j.auth.basic(USER, PASSWORD),
  {
    encrypted: 'ENCRYPTION_ON',
    trust: 'TRUST_ALL_CERTIFICATES'
  }
);

async function cleanAndSeed() {
  const session = driver.session();
  try {
    console.log("🧹 Wiping database clean...");
    await session.run("MATCH (n) DETACH DELETE n");

    console.log("🌱 Inserting fresh Supply Chain Graph...");
    await session.run(`
      CREATE (s1:Supplier {name: "TechComponent Corp"}),
             (s2:Supplier {name: "Global Metals Inc"}),
             (m:Manufacturer {name: "Apex Electronics"}),
             (d:Distributor {name: "LogiSpeed Global"}),
             (r:Retailer {name: "MegaStore Online"})

      CREATE (s1)-[:SUPPLIES]->(m),
             (s2)-[:SUPPLIES]->(m),
             (m)-[:SHIPS_TO]->(d),
             (d)-[:DELIVERS_TO]->(r)
    `);

    console.log("✅ Reset and seeding complete!");
  } catch (err) {
    console.error("❌ Error during reset:", err.message);
  } finally {
    await session.close();
    await driver.close();
  }
}

cleanAndSeed();