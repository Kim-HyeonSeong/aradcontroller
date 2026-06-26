import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiIot from './BulkCmdApiIotDevice';

export async function applyCmdListIotDevicePost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiIot.createIot(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListIotDeviceDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiIot.deleteIot(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAC_FILTER_STATUS) {
    ret = await BulkCmdApiIot.deleteIotMacFilterSts(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListIotDeviceGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action == CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiIot.showIotAll(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_ONE) {
    ret = await BulkCmdApiIot.showIotOne(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiIot.showIotMapDvc(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiIot.showIotUnmapDvc(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_EXIST_NAME) {
    ret = await BulkCmdApiIot.existIotName(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_EXIST_IP) {
    ret = await BulkCmdApiIot.existIotIp(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_BSM_CONFIG) {
    ret = await BulkCmdApiIot.showIotBsmCfg(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_BSM_STATUS) {
    ret = await BulkCmdApiIot.showIotBsmSts(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_TEMPLATE) {
    ret = await BulkCmdApiIot.downloadIotBsmTemplate(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_EXPORT) {
    ret = await BulkCmdApiIot.exportIotBsmCfg(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_MAC_FILTER_STATUS) {
    ret = await BulkCmdApiIot.showIotMacFilterSts(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_MAC_FILTER_CONFIG) {
    ret = await BulkCmdApiIot.showIotMacFilterCfg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result == CstDef.BULK_PROC_FAIL && ret.msg == '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListIotDevicePut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action == CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiIot.modifyIot(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiIot.enableIot(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiIot.mapIotVn(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_BSM_CONFIG) {
    ret = await BulkCmdApiIot.modifyIotBsmCfg(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_BSM_UNLOCK) {
    ret = await BulkCmdApiIot.unlockIotBsm(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_MAC_FILTER_CONFIG) {
    ret = await BulkCmdApiIot.modifyIotMacFilterCfg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}