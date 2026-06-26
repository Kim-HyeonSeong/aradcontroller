import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiSgw from './BulkCmdApiSgw';

export async function applyCmdListSgwPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgw.createSgw(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = await BulkCmdApiSgw.copySgw(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListSgwDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgw.deleteSgw(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListSgwGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgw.showSgwAll();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_DEF) {
    ret = await BulkCmdApiSgw.showSgwDef(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_NEW) {
    ret = await BulkCmdApiSgw.showSgwNew(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiSgw.showSgwMapVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiSgw.showSgwUnmapVn();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXIST_ID) {
    ret = await BulkCmdApiSgw.existSgwId(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXIST_DVC) {
    ret = await BulkCmdApiSgw.existSgwDvcId(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXPORT) {
    ret = await BulkCmdApiSgw.exportSgw();
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSgwPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSgw.modifySgw(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiSgw.enableSgw(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_LOGIN) {
    ret = await BulkCmdApiSgw.loginSgw(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiSgw.mapSgwVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiSgw.unmapSgwVn(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
