import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiSnwg from './BulkCmdApiServiceNetworkGroup';
import * as BulkCmdApiSnw from './BulkCmdApiServiceNetwork';

export async function applyCmdListSnwgPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSnwg.createSnwg(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = await BulkCmdApiSnwg.copySnwg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListSnwgDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSnwg.deleteSnwg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListSnwgGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSnwg.showSnwgAll();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_DEF) {
    ret = await BulkCmdApiSnwg.showSnwgDef();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ONE) {
    ret = await BulkCmdApiSnwg.showSnwgOne(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_NEW) {
    ret = await BulkCmdApiSnwg.showSnwgNew(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_VN) {
      ret = await BulkCmdApiSnwg.showSnwgMapVn(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_VN) {
      ret = await BulkCmdApiSnwg.showSnwgUnmapVn(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSnwgPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSnwg.modifySnwg(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiSnwg.enableSnwg(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
    ret = await BulkCmdApiSnwg.mapSnwgSnw(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
    ret = await BulkCmdApiSnwg.unmapSnwgSnw(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UNMAP_ALL_SNW) {
    ret = await BulkCmdApiSnwg.unmapAllSnwgSnw(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_MAP_VN) {
    ret = await BulkCmdApiSnwg.mapSnwgVn(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_UNMAP_VN) {
    ret = await BulkCmdApiSnwg.unmapSnwgVn(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_UNMAP_ALL_VN) {
    ret = await BulkCmdApiSnwg.unmapAllSnwgVn(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_RENAME) {
    ret = await BulkCmdApiSnwg.renameSnwg(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListSnwPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSnw.createSnw(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = await BulkCmdApiSnw.copySnw(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListSnwDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSnw.deleteSnw(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListSnwGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action == CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSnw.showSnwAll();
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_DEF) {
    ret = await BulkCmdApiSnw.showSnwDef();
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_ONE) {
    ret = await BulkCmdApiSnw.showSnwOne(cmd.info);
  }else if (cmd.action == CstDef.NEW_BULK_ACTION_NEW) {
    ret = await BulkCmdApiSnw.showSnwNew(cmd.info);
  } else if (cmd.action == CstDef.NEW_BULK_ACTION_TEMPLATE_BULK) {
    ret = await BulkCmdApiSnw.downloadSnwTemplateBulk();
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result == CstDef.BULK_PROC_FAIL && ret.msg == '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSnwPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSnw.modifySnw(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ENABLE) {
    ret = await BulkCmdApiSnw.enableSnw(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
