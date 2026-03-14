// It is crucial to import the User interface to avoid using 'any'
import { IUser } from '../models/user.model';

// This is where we "augment" the existing Express Request interface
declare global {
  namespace Express {
    export interface Request {
      // We are adding the 'user' property, making it optional
      user?: IUser;
    }
  }
}

export {};