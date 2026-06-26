import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiDvcg from './BulkCmdApiDeviceGroup';
import * as BulkCmdApiDvc from './BulkCmdApiDevice';

export async function applyCmdListDvcgPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvcg.createDvcg(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = await BulkCmdApiDvcg.copyDvcg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListDvcgDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvcg.deleteDvcg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListDvcgGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvcg.showDvcgAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_DEF) {
    ret = await BulkCmdApiDvcg.showDvcgDef(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
    ret = await BulkCmdApiDvcg.showDvcgMapDvc(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListDvcgPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvcg.modifyDvcg(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MOVE) {
    ret = await BulkCmdApiDvcg.moveDvcg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListDvcPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvc.createDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_IMPORT) {
    ret = await BulkCmdApiDvc.importDvc(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListDvcDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvc.deleteDvc(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListDvcGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvc.showDvcAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ONE) {
    ret = await BulkCmdApiDvc.showDvcOne(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ONE_NAME) {
    ret = await BulkCmdApiDvc.showDvcOneName(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_NEW) {
    ret = await BulkCmdApiDvc.showDvcNew(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXPORT) {
    ret = await BulkCmdApiDvc.exportDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_FEATURE_STS) {
    ret = await BulkCmdApiDvc.showDvcFeatureSts(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_TEMPLATE) {
    ret = await BulkCmdApiDvc.downloadDvcTemplate();
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListDvcPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvc.modifyDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiDvc.enableDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_REBOOT) {
    ret = await BulkCmdApiDvc.rebootDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_REPLACE) {
    ret = await BulkCmdApiDvc.replaceDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_NETOPER) {
    ret = await BulkCmdApiDvc.netoperDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_LOGIN) {
    ret = await BulkCmdApiDvc.loginDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_AUTO_START) {
    ret = await BulkCmdApiDvc.autoStartDvc(cmd.info);
  }else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiDvc.mapDvcIot(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_RENAME) {
    ret = await BulkCmdApiDvc.renameDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MOVE) {
    ret = await BulkCmdApiDvc.moveDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ADDRESSING_RULE) {
    ret = await BulkCmdApiDvc.applyAddressingRuleSetDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_LOCATION_DETERMINED_RESET) {
    ret = await BulkCmdApiDvc.locationDeterminedResetDvc(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
