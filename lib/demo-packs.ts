import type { StudyPack } from "@/types/study";
const makeCards = (items: [string,string][]) => items.map(([question,answer],i) => ({
  id: `card-${i+1}`, question, answer, difficulty: i < 3 ? "Easy" as const : i < 6 ? "Medium" as const : "Hard" as const,
  repetitions: 0, intervalDays: 0, easeFactor: 2.5, dueAt: Date.now()
}));
const makeQuiz = (items: [string,[string,string,string,string],number,string][]) => items.map(([question,options,correctIndex,explanation],i)=>({
  id:`q-${i+1}`,question,options,correctIndex,explanation
}));
export const demoPacks: StudyPack[] = [
  {
    id:"demo-normalization", title:"Database Normalization & SQL Indexing", level:"Undergraduate",
    sourceName:"StudyCache sample pack", sourceCharacters:0, createdAt:Date.now()-86400000, updatedAt:Date.now(),
    eli5Summary:[
      "Database normalization organizes information into related tables so that facts are stored in the right place.",
      "First Normal Form (1NF) means each cell contains one value and each row can be identified uniquely.",
      "Second Normal Form (2NF) requires 1NF and removes partial dependencies on part of a composite key.",
      "Third Normal Form (3NF) requires 2NF and removes dependencies between non-key columns.",
      "A SQL index is a data structure that helps the database find rows faster, much like an index in a book.",
      "Indexes can speed up reads but use storage and may slow down inserts, updates and deletes. Add them to columns commonly searched or joined."
    ],
    glossary:[
      {term:"Normalization",definition:"Organizing relational data to reduce duplication and update problems."},
      {term:"Primary key",definition:"A column or set of columns that uniquely identifies each row."},
      {term:"Foreign key",definition:"A field that references a key in another table and helps maintain relationships."},
      {term:"1NF",definition:"A table has atomic values and no repeating groups."},
      {term:"2NF",definition:"A table is in 1NF and every non-key attribute depends on the whole candidate key."},
      {term:"3NF",definition:"A table is in 2NF and non-key attributes do not depend transitively on a key."},
      {term:"SQL index",definition:"An auxiliary structure that improves retrieval speed at the cost of storage and write overhead."}
    ],
    flashcards:makeCards([
      ["What is database normalization?","Structuring tables to reduce duplication and anomalies."],
      ["What does a primary key do?","Uniquely identifies each row in a table."],
      ["What is a foreign key?","A field referencing a key in another table."],
      ["What is the main 1NF rule?","Each cell contains one atomic value; no repeating groups."],
      ["What does 2NF remove?","Partial dependency on part of a composite candidate key."],
      ["What does 3NF remove?","Transitive dependencies between non-key attributes."],
      ["What is an SQL index?","A lookup structure that helps find rows faster."],
      ["What is one cost of indexing?","Extra storage and slower writes."],
      ["When might an index help?","On frequently filtered, joined or sorted columns."],
      ["What is an update anomaly?","An inconsistency caused by duplicated facts during data changes."]
    ]),
    quiz:makeQuiz([
      ["What is the main goal of normalization?",["Increase duplication","Reduce redundancy and anomalies","Remove all relationships","Encrypt every table"],1,"Normalization organizes facts to reduce unnecessary duplication and modification anomalies."],
      ["Which rule is associated with 1NF?",["Each cell holds one value","Every table has ten columns","No foreign keys are allowed","All columns must be numeric"],0,"First Normal Form requires atomic values and no repeating groups."],
      ["2NF primarily removes which problem?",["Transitive dependency","Partial dependency","All indexes","Duplicate databases"],1,"Second Normal Form removes partial dependencies on a composite candidate key."],
      ["What is a typical benefit of an index?",["Faster lookups","No storage cost","Faster every write","Automatic normalization"],0,"Indexes can reduce the work required to locate matching rows."],
      ["Which is a possible disadvantage of indexes?",["They prevent SELECT queries","They always duplicate tables","They add storage and write overhead","They remove primary keys"],2,"Indexes must be maintained when data changes and consume disk space."]
    ])
  },
  {
    id:"demo-respiration", title:"Cellular Respiration & ATP Synthesis", level:"High School",
    sourceName:"StudyCache sample pack", sourceCharacters:0, createdAt:Date.now()-43200000, updatedAt:Date.now(),
    eli5Summary:[
      "Cellular respiration is how cells release usable energy from glucose.",
      "The overall process uses glucose and oxygen and produces carbon dioxide, water and ATP.",
      "Glycolysis happens in the cytoplasm. It splits one glucose molecule into two pyruvate molecules and produces a small amount of ATP.",
      "When oxygen is available, pyruvate is processed and the citric acid cycle takes place in the mitochondrial matrix.",
      "The electron transport chain is located on the inner mitochondrial membrane. It creates a proton gradient that powers ATP synthase.",
      "ATP is the cell's immediate energy currency. Cells use it to power movement, transport and chemical reactions."
    ],
    glossary:[
      {term:"Cellular respiration",definition:"A set of reactions that transfers energy from food molecules into ATP."},
      {term:"Glucose",definition:"A simple sugar that cells can break down to release energy."},
      {term:"Glycolysis",definition:"The first stage of respiration, splitting glucose in the cytoplasm."},
      {term:"Mitochondrion",definition:"An organelle where major aerobic respiration stages occur."},
      {term:"ATP",definition:"A molecule that stores and transfers usable energy in cells."},
      {term:"Electron transport chain",definition:"Membrane protein complexes that transfer electrons and pump protons."},
      {term:"ATP synthase",definition:"An enzyme that uses a proton gradient to make ATP."}
    ],
    flashcards:makeCards([
      ["What is cellular respiration?","The process cells use to release energy from food and make ATP."],
      ["What is the main fuel molecule in this overview?","Glucose."],
      ["Where does glycolysis occur?","In the cytoplasm."],
      ["What does glycolysis produce from glucose?","Two pyruvate molecules and a small ATP yield."],
      ["Where is the citric acid cycle located in eukaryotes?","The mitochondrial matrix."],
      ["Where is the electron transport chain?","On the inner mitochondrial membrane."],
      ["What drives ATP synthase?","A proton gradient across the inner mitochondrial membrane."],
      ["What is ATP often called?","The cell's immediate energy currency."],
      ["Name two products of aerobic respiration besides ATP.","Carbon dioxide and water."],
      ["Why is oxygen important in aerobic respiration?","It acts as the final electron acceptor in the electron transport chain."]
    ]),
    quiz:makeQuiz([
      ["What is the main purpose of cellular respiration?",["Make glucose","Release energy to produce ATP","Store sunlight","Build cell walls"],1,"Cellular respiration transfers energy from food into ATP."],
      ["Where does glycolysis take place?",["Nucleus","Cytoplasm","Mitochondrial matrix","Ribosome"],1,"Glycolysis takes place in the cytoplasm."],
      ["Which organelle is central to aerobic respiration in eukaryotic cells?",["Mitochondrion","Golgi apparatus","Lysosome","Chloroplast"],0,"The mitochondrion contains the citric acid cycle and electron transport chain."],
      ["What powers ATP synthase?",["A proton gradient","DNA replication","Glucose entering the nucleus","Light directly"],0,"Protons flowing down their electrochemical gradient drive ATP synthase."],
      ["What is oxygen's role in the electron transport chain?",["It is the first enzyme","It is the final electron acceptor","It breaks down ATP","It stores glucose"],1,"Oxygen accepts electrons at the end of the chain and combines with protons to form water."]
    ])
  }
];
