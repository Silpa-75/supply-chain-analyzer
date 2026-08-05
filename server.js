const express = require('express');
const neo4j = require('neo4j-driver');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const URI = "bolt://db-373eca5c.databases.cognodb.com:7687";
const USER = process.env.NEO4J_USER || "cognodb";
const PASSWORD = process.env.NEO4J_PASSWORD || "dac23addd85779c67d76cb3ce0d1e0d9";

const driver = neo4j.driver(
  URI,
  neo4j.auth.basic(USER, PASSWORD),
  { encrypted: 'ENCRYPTED', trust: 'TRUST_ALL_CERTIFICATES' }
);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'client')));

app.get('/api/graph', async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(`
      MATCH (n)-[r]->(m)
      RETURN labels(n)[0] AS sourceType, 
             properties(n).name AS sourceName, 
             type(r) AS relationship, 
             labels(m)[0] AS targetType, 
             properties(m).name AS targetName
    `);

    const records = result.records.map(record => ({
      sourceType: record.get('sourceType') || 'Node',
      sourceName: record.get('sourceName') || 'Unnamed',
      relationship: record.get('relationship') || 'CONNECTED_TO',
      targetType: record.get('targetType') || 'Node',
      targetName: record.get('targetName') || 'Unnamed'
    }));

    console.log(`[API /api/graph] Returning ${records.length} relationships.`);
    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    console.error('Database error:', error.message);
    res.status(500).json({ error: 'Failed to fetch graph data', details: error.message });
  } finally {
    await session.close();
  }
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});