import dotenv from 'dotenv';
dotenv.config();

import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { authRouter } from './features/auth';
import { venuesRouter } from './features/venues';
import { outletsRouter } from './features/outlets';
import { usersRouter } from './features/users';
import { productsRouter } from './features/products';
import { inventoryRouter } from './features/inventory';
import { salesRouter } from './features/sales/sales.routes';
import tillsRouter from './features/tills/tills.routes';
import { reportsRouter } from './features/reports/reports.routes';
import stocktakeRoutes from './features/stocktake/stocktake.routes';
import { pricingRouter } from './features/pricing';
import { returnsRouter } from './features/returns';
import { vatRouter } from './features/vat';

const app: Express = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/venues', venuesRouter);
app.use('/api/outlets', outletsRouter);
app.use('/api/users', usersRouter);
app.use('/api/tills', tillsRouter);
app.use('/api/products', productsRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/sales', salesRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/stocktake', stocktakeRoutes);
app.use('/api/pricing', pricingRouter);
app.use('/api/returns', returnsRouter);
app.use('/api/vat', vatRouter);

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', message: 'Standalone Merchandise POS API is running' });
});

export default app;
