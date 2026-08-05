# 🔗 Supply Chain Dependency & Bottleneck Analyzer

A graph-backed web application built for the **Wexa AI Take-Home Assignment (CognoDB Assignment 2)**.

This application models end-to-end supply chain dependencies—from tier-1 suppliers to online retailers—allowing non-technical logistics managers to analyze multi-hop failure paths and single-point-of-failure bottlenecks in real time.

---

## 💡 Why a Graph Database?

Relational databases (RDBMS) struggle with multi-tier supply chains. Querying a 4-hop dependency chain (`Supplier ➔ Manufacturer ➔ Distributor ➔ Retailer`) in SQL requires complex, slow `JOIN` operations that scale exponentially in cost as depth increases.

**Graph databases earn their place here because:**
1. **Relationships as First-Class Entities:** Traversing dependencies is an O(1) pointer-hopping operation regardless of total database size.
2. **Deep Traversals:** Questions like *"Which downstream retailers are impacted if Supplier X experiences a supply halt?"* can be answered in a single multi-hop Cypher query (`MATCH path = (s:Supplier)-[*2..4]->(r:Retailer)`).
3. **Flexible Schema:** Supply chains constantly evolve with new logistics nodes and transit checkpoints without demanding rigid SQL schema migrations.

---

## 📐 Graph Data Model

```text
(Supplier:TechComponent Corp) ──[:SUPPLIES]──► (Manufacturer:Apex Electronics)
(Supplier:Global Metals Inc)  ──[:SUPPLIES]──► (Manufacturer:Apex Electronics)
                                                    │
                                               [:SHIPS_TO]
                                                    ▼
(Retailer:MegaStore Online)  ◄──[:DELIVERS_TO]── (Distributor:LogiSpeed Global)
