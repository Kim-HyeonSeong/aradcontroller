import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiVng from './BulkCmdApiVirtualNetworkGroup';
import * as BulkCmdApiVn from './BulkCmdApiVirtualNetwork';

export async function applyCmdListVngPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiVng.createVng(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = await BulkCmdApiVng.copyVng(cmd.info);
  }else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListVngDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiVng.deleteVng(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListVngGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiVng.showVngAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ONE) {
    ret = await BulkCmdApiVng.showVngOne(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_DEF) {
    ret = await BulkCmdApiVng.showVngDef(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiVng.showVngMapVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiVng.showVngUnmapVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
    ret = await BulkCmdApiVng.showVngMapDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_DVC) {
    ret = await BulkCmdApiVng.showVngUnmapDvc(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListVngPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiVng.modifyVng(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiVng.enableVng(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiVng.mapVngVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiVng.unmapVngVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ALL_VN) {
    ret = await BulkCmdApiVng.unmapAllVngVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
    ret = await BulkCmdApiVng.mapVngDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_DVC) {
    ret = await BulkCmdApiVng.unmapVngDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ALL_DVC) {
    ret = await BulkCmdApiVng.unmapAllVngDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MOVE) {
    ret = await BulkCmdApiVng.moveVng(cmd.info);
  }else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListVnPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiVn.createVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = await BulkCmdApiVn.copyVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiVn.showVnMapVng(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
    ret = await BulkCmdApiVn.showVnMapDvc(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_IMPORT) {
    ret = await BulkCmdApiVn.importVnMultiVn(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListVnDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action == CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiVn.deleteVn(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_IMPORT) {
    ret = await BulkCmdApiVn.deleteVnMultiVn();
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListVnGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiVn.showVnAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ONE) {
    ret = await BulkCmdApiVn.showVnOne(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_DEF) {
    ret = await BulkCmdApiVn.showVnDef(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_NEW) {
    ret = await BulkCmdApiVn.showVnNew(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXPORT) {
    ret = await BulkCmdApiVn.exportVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXIST_ID) {
    ret = await BulkCmdApiVn.existVnId(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_TEMPLATE) {
    ret = await BulkCmdApiVn.downloadVnMultiVnTemplate();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_TEMPLATE_BULK) {
    ret = await BulkCmdApiVn.downloadVnTemplateBulk();
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListVnPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiVn.modifyVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiVn.enableVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ROUTE) {
    ret = await BulkCmdApiVn.routeVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_SNWG) {
    ret = await BulkCmdApiVn.mapSnwgtoVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_SNWG) {
    ret = await BulkCmdApiVn.unmapSnwgtoVn(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
