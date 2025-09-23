import 'express';
import express, { Application } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import appRoutes from '.';
import rootRoutes from './api/root/root.controller';
import userRouter from './api/v1/routes/usersRoute';

const app: Application = express();

app.use(helmet()); // this is for security, if you have questions , read it on npmjs
app.use(morgan('dev')); //this is what is causing that / 200 <time in ms> stuff youre seeung in your terminal
app.use(express.json()); //normal shi

app.use(express.urlencoded({ extended: true }));
//add all them routes here
app.use(rootRoutes); // this contains the routes localhost:port/ and localhost:port/health
app.use('/api', appRoutes);
app.use('/api/v1/users', userRouter);

// Error handling middleware

export default app;
