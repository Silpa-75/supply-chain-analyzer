require('dotenv').config();
const neo4j = require('neo4j-driver');
const dns = require('dns');

// Prioritize IPv4 for socket stability
dns.setDefaultResultOrder('ipv4first');

// Match the exact protocol and options used in server.js
const URI = 'bolt+ssc://db-373eca5c.databases.cognodb.com:7687';
const USER = 'cognodb';
const PASSWORD = 'dac23addd85779c67d76cb3ce0d1e0d9';

console.log('🔗 Connecting to CognoDB for seeding at:', URI);

const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

async function seedData() {
  const session = driver.session();
  try {
    console.log('🧹 Clearing old data...');
    await session.run('MATCH (n) DETACH DELETE n');

    console.log('🌱 Seeding supply chain graph data...');
    await session.run(`
      CREATE (s1:Supplier {id: 'SUP01', name: 'TechComponent Corp', location: 'Taiwan'})
      CREATE (s2:Supplier {id: 'SUP02', name: 'Global Metals Inc', location: 'Germany'})
      CREATE (m1:Manufacturer {id: 'MFG01', name: 'Apex Electronics', location: 'Vietnam'})
      CREATE (d1:Distributor {id: 'DST01', name: 'LogiSpeed Global', location: 'USA'})
      CREATE (r1:Retailer {id: 'RET01', name: 'MegaStore Online', location: 'USA'})

      CREATE (s1)-[:SUPPLIES {item: 'Microchips', leadTimeDays: 14}]->(m1)
      CREATE (s2)-[:SUPPLIES {item: 'Aluminum Casing', leadTimeDays: 21}]->(m1)
      CREATE (m1)-[:SHIPS_TO {carrier: 'OceanFreight', transitDays: 10}]->(d1)
      CREATE (d1)-[:DELIVERS_TO {method: 'AirExpress', transitDays: 2}]->(r1)
    `);

    console.log('✅ Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding Failed:', error.message);
  } finally {
    await session.close();
    await driver.close();
  }
}

seedData();