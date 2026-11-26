// CONTROLLER: UserAccounts HTTP request/response handling.
import { NextFunction, Request, Response } from 'express';
import { parseId, requireBody, requireBoolean, requireText } from '../middleware/validation';
import { userService } from '../services/userService';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = requireBody(req.body);
    const userName = requireText(body.userName, 'userName', 50);
    const password = requireText(body.password, 'password', 255);
    const user = await userService.login(userName, password);
    res.status(200).json({ success: true, message: 'Login successful', data: user });
  } catch (err) {
    next(err);
  }
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = requireBody(req.body);
    const userName = requireText(body.userName, 'userName', 50);
    const password = requireText(body.password, 'password', 255);
    const isActive =
      body.isActive === undefined ? true : requireBoolean(body.isActive, 'isActive');
    const user = await userService.register(userName, password, isActive);
    res.status(201).json({ success: true, message: 'User registered', data: user });
  } catch (err) {
    next(err);
  }
}

export async function getAllUsers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const users = await userService.getAll();
    res.status(200).json({ success: true, message: 'Users retrieved', data: users });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseId(req.params.id, 'id');
    const user = await userService.getById(id);
    res.status(200).json({ success: true, message: 'User retrieved', data: user });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = requireBody(req.body);
    const userId = parseId(req.params.id ?? body.userId, 'userId');
    const changes = {
      userName:
        body.userName === undefined ? undefined : requireText(body.userName, 'userName', 50),
      password:
        body.password === undefined ? undefined : requireText(body.password, 'password', 255),
      isActive:
        body.isActive === undefined ? undefined : requireBoolean(body.isActive, 'isActive'),
    };
    const updated = await userService.update(userId, changes);
    res.status(200).json({ success: true, message: 'User updated', data: updated });
  } catch (err) {
    next(err);
  }
}
