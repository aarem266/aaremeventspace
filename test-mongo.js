const { MongoClient, ServerApiVersion } = require('mongodb');

// Replace the ENCODED_PASSWORD and DBNAME variables if needed.
const uri = "mongodb+srv://aareminitial_db_user:allen%4012232212@cluster0.191rrgq.mongodb.net/aarem?retryWrites=true&w=majority";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    await client.close();
  }
}
run().catch(err => {
  console.error('CONNECTION ERROR:');
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
