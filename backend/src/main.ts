import { createApp } from './app';
import { connectDb } from './config/db';
import {categoryService} from "./services/category.service";

async function bootstrap(): Promise<void> {
    await connectDb();
    await categoryService.ensureDefaults();

    const port = Number(process.env.PORT ?? 3000);
    createApp().listen(port, () => console.log(`StudBudget: http://localhost:${port}`));
}

bootstrap().catch((err) => {
    console.error('Не вдалося запустити застосунок:', err);
    process.exit(1);
});







