import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/error-handler';
import {apiRouter} from "./routes/api";

export function createApp() {
    const app = express();
    app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' }));
    app.use(express.json());
    app.use('/api', apiRouter);
    app.use(errorHandler);
    return app;
}