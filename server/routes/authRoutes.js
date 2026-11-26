import { Router } from 'express';
import { login } from '../controllers/authController.js';

export default Router().post('/login', login);
