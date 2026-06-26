import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiHistoryAdmin from './BulkCmdApiHistoryAdmin';
import * as BulkCmdApiHistoryUnauthLog from './BulkCmdApiHistoryUnauthLog';

export async function applyCmdListHistoryAdminPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListHistoryAdminDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListHistoryAdminGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiHistoryAdmin.showHistoryAdmin(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListHistoryAdminPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListHistoryUnauthLogPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListHistoryUnauthLogDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListHistoryUnauthLogGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiHistoryUnauthLog.showHistoryUnauthLog(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXPORT) {
    ret = await BulkCmdApiHistoryUnauthLog.exportHistoryUnauthLog(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_FILTER) {
    ret = await BulkCmdApiHistoryUnauthLog.showHistoryUnauthLogFilter();
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListHistoryUnauthLogPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION_FILTER) {
    ret = await BulkCmdApiHistoryUnauthLog.modifyHistoryUnauthLogFilter(
      cmd.info
    );
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
