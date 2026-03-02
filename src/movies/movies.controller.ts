// import { Controller, Get, Query } from '@nestjs/common';
// import { MoviesService } from './movies.service';
// import { OpenAIService } from 'src/services/openai/openai.service';
// import { Movie } from './movies.schema';

// // movies.controller.ts
// @Controller('movies')
// export class MoviesController {
//   constructor(
//     private readonly moviesService: MoviesService,
//     private readonly openaiService: OpenAIService,
//   ) {}

//   // @Get('search')
//   // async search(@Query('text') text: string) {
//   //   // In a real app, you'd call an embedding API here first
//   //   const embedding = await this.openaiService.chatCompletion({
//   //     model: 'text-embedding-3-small',
//   //     messages: [{ role: 'user', content: text }],
//   //   });
//   //   return this.moviesService.semanticSearch(
//   //     JSON.parse(embedding.content as string),
//   //   );
//   // }

//   @Get('search')
//   async search(@Query('text') text: string): Promise<Movie[]> {
//     const vector = await this.moviesService.getEmbedding(text);
//     return await this.moviesService.semanticSearch(vector);
//   }

// }


import { Controller, Get, Query } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { Movie } from './movies.schema';

@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get('search')
  async search(@Query('text') text: string) {
    if (!text) return { message: 'Please provide a search term.' };

    // Step A: Convert user query to a vector
    const vector = await this.moviesService.getEmbedding(text);

    // Step B: Search the DB using that vector
    const results = await this.moviesService.semanticSearch(vector);

    return results as Movie[];
  }
}