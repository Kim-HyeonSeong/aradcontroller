import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiAccWeb from './BulkCmdApiAccountWeb';
import * as BulkCmdApiAccPgw from './BulkCmdApiAccountPgw';

export async function applyCmdListAccWebPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiAccWeb.createAccWeb(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_VERIFY_PWD) {
    ret = await BulkCmdApiAccWeb.verifyAccWeb(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListAccWebDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiAccWeb.deleteAccWeb(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListAccWebGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiAccWeb.showAccWebAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXPORT) {
    ret = await BulkCmdApiAccWeb.exportAccWeb();
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListAccWebPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiAccWeb.modifyAccWeb(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_LOCK) {
    ret = await BulkCmdApiAccWeb.lockAccWeb(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListAccPgwPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiAccPgw.createAccPgw(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListAccPgwDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiAccPgw.deleteAccPgw(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListAccPgwGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiAccPgw.showAccPgwAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_DEF) {
    ret = await BulkCmdApiAccPgw.showAccPgwDef();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXPORT) {
    ret = await BulkCmdApiAccPgw.exportAccPgw();
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListAccPgwPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiAccPgw.modifyAccPgw(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
