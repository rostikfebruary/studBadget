import { Router } from 'express';
import { categoryController } from '../controllers/category.controller';
import { paymentController } from '../controllers/payment.controller';
import { periodController } from '../controllers/period.controller';
import { planController } from '../controllers/plan.controller';
import { transactionController } from '../controllers/transaction.controller';

export const apiRouter = Router();

apiRouter.get('/plan', planController.get);

apiRouter.get('/period', periodController.get);
apiRouter.put('/period', periodController.set);

apiRouter.get('/categories', categoryController.list);

apiRouter.get('/transactions', transactionController.list);
apiRouter.post('/transactions', transactionController.add);

apiRouter.get('/payments', paymentController.list);
apiRouter.post('/payments', paymentController.add);
apiRouter.patch('/payments/:id/pay', paymentController.pay);