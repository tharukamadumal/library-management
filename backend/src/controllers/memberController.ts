// CONTROLLER: Members HTTP request/response handling.
import { NextFunction, Request, Response } from 'express';
import {
  parseId,
  parseOptionalBooleanQuery,
  requireBody,
  requireBoolean,
  requireMobileNumber,
  requireText,
} from '../middleware/validation';
import { memberService } from '../services/memberService';

export async function getAllMembers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const isActive = parseOptionalBooleanQuery(req.query.isActive, 'isActive');
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const members = await memberService.getAll({ isActive, search });
    res.status(200).json({ success: true, message: 'Members retrieved', data: members });
  } catch (err) {
    next(err);
  }
}

export async function getMemberById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseId(req.params.id, 'id');
    const member = await memberService.getById(id);
    res.status(200).json({ success: true, message: 'Member retrieved', data: member });
  } catch (err) {
    next(err);
  }
}

export async function saveMember(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = requireBody(req.body);
    const firstName = requireText(body.firstName, 'firstName', 60);
    const lastName = requireText(body.lastName, 'lastName', 60);
    const mobileNumber = requireMobileNumber(body.mobileNumber, 'mobileNumber');
    const isActive =
      body.isActive === undefined ? true : requireBoolean(body.isActive, 'isActive');

    const created = await memberService.create(firstName, lastName, mobileNumber, isActive);
    res.status(201).json({ success: true, message: 'Member created', data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateMember(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = requireBody(req.body);
    const memberId = parseId(req.params.id ?? body.memberId, 'memberId');
    const changes = {
      firstName:
        body.firstName === undefined ? undefined : requireText(body.firstName, 'firstName', 60),
      lastName:
        body.lastName === undefined ? undefined : requireText(body.lastName, 'lastName', 60),
      mobileNumber:
        body.mobileNumber === undefined
          ? undefined
          : requireMobileNumber(body.mobileNumber, 'mobileNumber'),
      isActive:
        body.isActive === undefined ? undefined : requireBoolean(body.isActive, 'isActive'),
    };
    const updated = await memberService.update(memberId, changes);
    res.status(200).json({ success: true, message: 'Member updated', data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteMember(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseId(req.params.id, 'id');
    await memberService.delete(id);
    res.status(200).json({ success: true, message: 'Member deleted' });
  } catch (err) {
    next(err);
  }
}
