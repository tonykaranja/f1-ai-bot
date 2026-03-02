import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { LlamaService } from './services/llama/llama';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggingInterceptor } from './middleware/logging.interceptor';
import { AllExceptionsFilter } from './middleware/http-exception.filter';
import { WinstonLoggerAdapter } from './middleware/winston-logger.adapter';
import * as winston from 'winston';
import { utilities as nestWinstonModuleUtilities } from 'nest-winston';
import { PiconixLogTransport } from './middleware/piconix.logger';
import { HttpAdapterHost } from '@nestjs/core';
import { OpenAIService } from './services/openai/openai.service';
import { DbService } from './services/db.service';
import { MoviesService } from './movies/movies.service';
import { MoviesController } from './movies/movies.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { MovieSchema } from './movies/movies.schema';import { global } from 'process';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: global.config.mongoDbUrl,
        useNewUrlParser: true,
        useUnifiedTopology: true,
        dbName: global.config.appName,
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AppController, MoviesController],
  providers: [
    AppService,
    LlamaService,
    OpenAIService,
    DbService,
    MoviesService,
    {
      provide: 'WINSTON_LOGGER',
      useFactory: () => {
        return winston.createLogger({
          transports: [
            new winston.transports.Console({
              format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.ms(),
                nestWinstonModuleUtilities.format.nestLike('piconix', {
                  colors: true,
                  prettyPrint: true,
                }),
              ),
            }),
            new PiconixLogTransport({
              handleExceptions: true,
              handleRejections: true,
            }),
          ],
        });
      },
    },
    {
      provide: 'LOGGER',
      useFactory: (winstonLogger) => {
        return new WinstonLoggerAdapter(winstonLogger);
      },
      inject: ['WINSTON_LOGGER'],
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_FILTER,
      useFactory: (httpAdapterHost, logger) => {
        return new AllExceptionsFilter(httpAdapterHost, logger);
      },
      inject: [HttpAdapterHost, 'LOGGER'],
    },
    {
      pr
    }
  ],
})
export class AppModule {}
