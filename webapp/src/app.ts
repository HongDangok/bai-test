import express, { Express } from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import { config } from './config';
import routes from './routes';
import { errorHandler, notFoundHandler, requestLogger } from './middleware';

const app: Express = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(requestLogger);

const publicDir = path.join(__dirname, '../public');
app.use(express.static(publicDir));

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use(config.api.prefix, routes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
