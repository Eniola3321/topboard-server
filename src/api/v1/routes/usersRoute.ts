import { Router } from 'express';
//im not even trying to explain this file, if you dont understand this, just leave fullstack
import {
  signUp,
  login,
  forgetPassword,
  resetPassword,
} from '../controllers/authController';

const router: Router = Router();
router.route('/signup').post(signUp);
router.route('/login').post(login);
router.route('/forgetPassword').post(forgetPassword);
router.route('/resetPassword').patch(resetPassword);
export default router;

//toh this is where it gets weird, from here move to that index.ts file you'll see in
