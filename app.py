from neo4j import GraphDatabase

# --- YOUR DATABASE CREDENTIALS ---
URI = "bolt+s://db-373eca5c.databases.cognodb.com"
USER = "cognodb"
PASSWORD = "dac23addd85779c67d76cb3ce0d1e0d9"  # <--- Change this to your real password!

class SupplyChainAnalyzer:
    def __init__(self, uri, user, password):
        self.driver = GraphDatabase.driver(uri, auth=(user, password))

    def close(self):
        self.driver.close()

    def load_graph_data(self):
        query = """
        MATCH (n)-[r]->(m)
        RETURN labels(n)[0] AS source_type, n.name AS source_name, 
               type(r) AS relationship, 
               labels(m)[0] AS target_type, m.name AS target_name
        """
        with self.driver.session() as session:
            result = session.run(query)
            return [record.data() for record in result]

if __name__ == "__main__":
    analyzer = SupplyChainAnalyzer(URI, USER, PASSWORD)
    try:
        print("Connecting to CognoDB Cloud...")
        graph_data = analyzer.load_graph_data()
        print("\n==========================================")
        print("      SUPPLY CHAIN GRAPH DATA LOADED      ")
        print("==========================================\n")
        for record in graph_data:
            print(f"[{record['source_type']}] {record['source_name']} "
                  f"==({record['relationship']})==> "
                  f"[{record['target_type']}] {record['target_name']}")
        print("\n==========================================")
    finally:
        analyzer.close()