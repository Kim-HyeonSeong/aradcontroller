import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiSgwConfIntf from './BulkCmdApiSgwConfInterface';
import * as BulkCmdApiSgwConfBrg from './BulkCmdApiSgwConfBridge';
import * as BulkCmdApiSgwConfVlan from './BulkCmdApiSgwConfVlan';
import * as BulkCmdApiSgwConfStaticRoute from './BulkCmdApiSgwConfStaticRoute';

export function applyCmdListSgwConfIntfPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListSgwConfIntfDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListSgwConfIntfGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwConfIntf.showSgwConfIntf(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSgwConfIntfPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwConfIntf.modifySgwConfIntf(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export function applyCmdListSgwConfBrgPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListSgwConfBrgDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListSgwConfBrgGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwConfBrg.showSgwConfBridge(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSgwConfBrgPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwConfBrg.modifySgwConfBridge(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export function applyCmdListSgwConfVlanPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListSgwConfVlanDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListSgwConfVlanGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwConfVlan.showSgwConfVlan(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiSgwConfVlan.showSgwConfVlanMbr(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSgwConfVlanPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwConfVlan.modifySgwConfVlan(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiSgwConfVlan.modifySgwConfVlanMbr(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiSgwConfVlan.modifySgwConfVlanMbr(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export function applyCmdListSgwConfStaticRoutePost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export function applyCmdListSgwConfStaticRouteDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListSgwConfStaticRouteGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwConfStaticRoute.showSgwConfStaticRoute(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSgwConfStaticRoutePut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgwConfStaticRoute.modifySgwConfStaticRoute(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
