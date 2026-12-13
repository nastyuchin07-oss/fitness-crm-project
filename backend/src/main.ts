import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { spawn } from 'child_process';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors({ origin: true, credentials: true });
  app.use(cookieParser());

  // Запускаем JSON Server как дочерний процесс
  try {
    // Определяем путь к json-server в node_modules
    const jsonServerBin = path.join(__dirname, '..', 'node_modules', '.bin', 'json-server');

    // Запускаем: json-server --watch data/db.json --port 3001 --host 0.0.0.0
    const dbProcess = spawn(jsonServerBin, ['--watch', 'data/db.json', '--port', '3001', '--host', '0.0.0.0'], {
      stdio: 'inherit',
      shell: true // Важно для Windows/Linux
    });

    dbProcess.on('error', (err) => {
      console.error('Ошибка запуска JSON Server:', err);
    });
  } catch (error) {
    console.error('Ошибка при попытке запуска JSON Server:', error);
  }

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`Server is running on port ${port}`);
}

bootstrap();