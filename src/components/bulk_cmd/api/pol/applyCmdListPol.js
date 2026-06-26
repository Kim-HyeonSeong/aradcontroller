import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiPolg from './BulkCmdApiPolicyGroup';
import * as BulkCmdApiPol from './BulkCmdApiPolicy';

export async function applyCmdListPolgPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiPolg.createPolg(cmd.info);
  } else if(cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = await BulkCmdApiPolg.copyPolg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListPolgDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiPolg.deletePolg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListPolgGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiPolg.showPolgAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ONE) {
    ret = await BulkCmdApiPolg.showPolgOne(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_DEF) {
    ret = await BulkCmdApiPolg.showPolgDef(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiPolg.showPolgMapPol(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiPolg.showPolgUnmapPol(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
    ret = await BulkCmdApiPolg.showPolgMapDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_DVC) {
    ret = await BulkCmdApiPolg.showPolgUnmapDvc(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result == CstDef.BULK_PROC_FAIL && ret.msg == '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListPolgPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiPolg.modifyPolg(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiPolg.enablePolg(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiPolg.mapPolgPol(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiPolg.unmapPolgPol(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ALL_POL) {
    ret = await BulkCmdApiPolg.unmapAllPolgPol(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
    ret = await BulkCmdApiPolg.mapPolgDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_DVC) {
    ret = await BulkCmdApiPolg.unmapPolgDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ALL_DVC) {
    ret = await BulkCmdApiPolg.unmapAllPolgDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_PRIO) {
    ret = await BulkCmdApiPolg.priorityPolgPol(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MOVE) {
    ret = await BulkCmdApiPolg.movePolg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListPolPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiPol.createPol(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = await BulkCmdApiPol.copyPol(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListPolDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiPol.deletePol(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListPolGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiPol.showPolAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ONE) {
    ret = await BulkCmdApiPol.showPolOne(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListPolPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiPol.modifyPol(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiPol.enablePol(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
