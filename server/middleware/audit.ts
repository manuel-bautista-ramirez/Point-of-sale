import { Request, Response, NextFunction } from 'express';
import AuditLog, { AuditAction, AuditEntity } from '../models/AuditLog';

interface AuditRequest extends Request {
  auditAction?: AuditAction;
  auditEntity?: AuditEntity;
  auditEntityId?: number;
  auditDetails?: string;
}

export const auditLog = (action: AuditAction, entity: AuditEntity) => {
  return async (req: AuditRequest, res: Response, next: NextFunction) => {
    req.auditAction = action;
    req.auditEntity = entity;
    next();
  };
};

export const recordAuditLog = async (
  req: AuditRequest,
  res: Response,
  next: NextFunction
) => {
  const originalSend = res.send;
  
  res.send = function (data: any) {
    // Solo registrar si la respuesta es exitosa
    if (res.statusCode >= 200 && res.statusCode < 300 && req.user && req.auditAction) {
      const entity_id = req.auditEntityId || 
                       (req.params.id ? Number(req.params.id) : null) ||
                       (req.body.id ? Number(req.body.id) : null) ||
                       (data?.id ? Number(data.id) : null);

      AuditLog.create({
        user_id: req.user.id,
        action: req.auditAction,
        entity: req.auditEntity || 'other',
        entity_id,
        details: req.auditDetails || JSON.stringify({
          method: req.method,
          path: req.path,
          body: req.body,
        }),
        ip_address: req.ip || req.socket.remoteAddress,
        user_agent: req.headers['user-agent'],
        status: 'success',
      }).catch(err => console.error('Error al crear log de auditoría:', err));
    }
    
    return originalSend.call(this, data);
  };
  
  next();
};

export const recordLogin = async (req: Request, res: Response, next: NextFunction) => {
  const originalSend = res.send;
  
  res.send = function (data: any) {
    if (res.statusCode === 200 && data?.user) {
      AuditLog.create({
        user_id: data.user.id,
        action: 'login',
        entity: 'user',
        entity_id: data.user.id,
        details: 'Usuario inició sesión',
        ip_address: req.ip || req.socket.remoteAddress,
        user_agent: req.headers['user-agent'],
        status: 'success',
      }).catch(err => console.error('Error al crear log de login:', err));
    }
    
    return originalSend.call(this, data);
  };
  
  next();
};

export const recordLogout = async (req: Request, res: Response, next: NextFunction) => {
  if (req.user) {
    AuditLog.create({
      user_id: req.user.id,
      action: 'logout',
      entity: 'user',
      entity_id: req.user.id,
      details: 'Usuario cerró sesión',
      ip_address: req.ip || req.socket.remoteAddress,
      user_agent: req.headers['user-agent'],
      status: 'success',
    }).catch(err => console.error('Error al crear log de logout:', err));
  }
  next();
};
