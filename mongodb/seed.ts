import { MongoClient } from 'mongodb';
import OpenAI from 'openai';
import * as dotenv from 'dotenv';

dotenv.config();

// const MONGODB_URI="mongodb://localhost:5999/?directConnection=true"
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const uri = 'mongodb://localhost:5999/?directConnection=true/movies'
const client = new MongoClient(uri, {directConnection: true });

const moviesToSeed = [
  {
    title: 'The Midnight Galaxy',
    description: 'A silent explorer travels to the edge of the universe to find a lost signal.',
    genre: ['Sci-Fi', 'Adventure']
  },
  {
    title: 'Urban Cooking',
    description: 'A street artist finds redemption through the art of gourmet street food.',
    genre: ['Drama', 'Food']
  }
];

async function seed() {
  try {
    await client.connect();
    const db = client.db('netflix_clone');
    const collection = db.collection('movies');

    console.log('Emptying collection... 🧹');
    await collection.deleteMany({});

    for (const movie of moviesToSeed) {
      console.log(`Generating embedding for: ${movie.title}... 🧠`);

      // 1. Convert description to a Vector
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: movie.description,
      });

      const embedding = response.data[0].embedding;

      // 2. Insert into Mongo
      await collection.insertOne({
        ...movie,
        plotEmbedding: embedding,
        createdAt: new Date(),
      });
    }

    console.log('Seeding complete! 🚀');
  } finally {
    await client.close();
  }
}

seed();