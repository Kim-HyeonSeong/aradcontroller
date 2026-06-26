import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiDvcSts from './BulkCmdApiReportDeviceStatus';
import * as BulkCmdApiIotSts from './BulkCmdApiReportIotDeviceStatus';
import * as BulkCmdApiUnauthLog from './BulkCmdApiReportUnauthLog';
import * as BulkCmdApiSgwSts from './BulkCmdApiReportSgwStatus';

export function applyCmdListReportDvcStsPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListReportDvcStsDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListReportDvcStsGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvcSts.showReportDvcStatus(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export function applyCmdListReportDvcStsPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListReportIotStsPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListReportIotStsDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListReportIotStsGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiIotSts.showReportIotStatus(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export function applyCmdListReportIotStsPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListReportUnauthLogPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListReportUnauthLogDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListReportUnauthLogGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiUnauthLog.showReportUnauthLog(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export function applyCmdListReportUnauthLogPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListReportSgwStsPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListReportSgwStsDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListReportSgwStsGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwSts.showReportSgwStatus(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export function applyCmdListReportSgwStsPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}
