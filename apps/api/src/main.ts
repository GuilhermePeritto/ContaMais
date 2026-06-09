import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const origins = (
    config.get<string>("CORS_ORIGINS") ?? "http://localhost:5173"
  )
    .split(",")
    .map((o) => o.trim());

  app.enableCors({ origin: origins, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(config.get<string>("PORT") ?? 3333);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`🟢 ContaMais API rodando em http://localhost:${port}`);
}

bootstrap();
