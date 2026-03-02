// import { Get, Injectable } from '@nestjs/common';
// import { InjectModel } from '@nestjs/mongoose';
// import { Model, Query } from 'mongoose';
// import { Movie } from './movies.schema';
// import OpenAI from 'openai';

// @Injectable()
// export class MoviesService {
//   constructor(@InjectModel(Movie.name) private movieModel: Model<Movie>) {}

//   async semanticSearch(queryVector: number[]) {
//     return this.movieModel.aggregate([
//       {
//         $vectorSearch: {
//           index: 'vector_index', // The name of your Atlas Vector Search index
//           path: 'plotEmbedding',
//           queryVector: queryVector,
//           numCandidates: 100,
//           limit: 5,
//         },
//       },
//       {
//         $project: {
//           title: 1,
//           description: 1,
//           score: { $meta: 'vectorSearchScore' }, // Shows how close the match is! 🎯
//         },
//       },
//     ]);
//   }
// }

// movies.service.ts
// @Injectable()
// export class MoviesService {
//   private openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

//   async getEmbedding(text: string): Promise<number[]> {
//     const response = await this.openai.embeddings.create({
//       model: 'text-embedding-3-small',
//       input: text,
//       encoding_format: 'float',
//     });

//     return response.data[0].embedding; // This is our 1536-length array 🧬
//   }

//   async semanticSearch(queryVector: number[]) {
//     return await this.movieModel.aggregate([
//       {
//         $vectorSearch: {
//           index: 'vector_index', // The name of your Atlas Vector Search index
//           path: 'plotEmbedding',
//           queryVector: queryVector,
//           numCandidates: 100,
//           limit: 5,
//         },
//       },
//       {
//         $project: {
//           title: 1,
//           description: 1,
//           score: { $meta: 'vectorSearchScore' }, // Shows how close the match is! 🎯
//         },
//       },
//     ]);
//   }
// }

// movies.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import OpenAI from 'openai';
import { Movie } from './movies.schema';

@Injectable()
export class MoviesService {
  private openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  constructor(@InjectModel(Movie.name) private movieModel: Model<Movie>) {}

  // 1. Generate the vector for a string of text
  async getEmbedding(text: string): Promise<number[]> {
    const response = await this.openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
      // encoding_format: 'float',
    });
    return response.data[0].embedding;
  }

  // 2. Perform the semantic search in MongoDB
  async semanticSearch(queryVector: number[]) {
    return this.movieModel.aggregate([
      {
        $vectorSearch: {
          index: 'vector_index', // Must match your Atlas Index name
          path: 'plotEmbedding',
          queryVector: queryVector,
          numCandidates: 100,
          limit: 5,
        },
      },
      {
        $project: {
          _id: 0,
          title: 1,
          description: 1,
          score: { $meta: 'vectorSearchScore' },
        },
      },
    ]);
  }
}
