import { createApp } from "./app";
import AppDataSource from "./infrastructure/persistence/dataSource";

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    console.log("Database connected");

    const app = await createApp();

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error inicializing the server:", error);
    process.exit(1);
  }
}

bootstrap();
