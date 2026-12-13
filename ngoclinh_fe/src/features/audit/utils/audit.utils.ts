import { ACTION_OPTIONS, MODULE_OPTIONS } from '../constant/audit.constant';
import type { AuditAction, AuditModuleName } from '../types/audit.types';

export function getModuleLabel(m: AuditModuleName) {
  return MODULE_OPTIONS.find((x) => x.value === m)?.label ?? m;
}

export function getActionLabel(a: AuditAction) {
  return ACTION_OPTIONS.find((x) => x.value === a)?.label ?? a;
}

export function getActionTone(a: AuditAction) {
  if (a === 'VOID' || a === 'DELETE') return 'pink';
  if (a === 'CREATE' || a === 'FINALIZE') return 'mint';
  if (a === 'STATUS_CHANGE' || a === 'ADJUST' || a === 'BROADCAST')
    return 'yellow';
  return 'neutral';
}
