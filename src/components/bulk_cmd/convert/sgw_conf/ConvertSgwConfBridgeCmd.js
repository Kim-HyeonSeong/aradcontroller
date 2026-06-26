import * as CstDef from '../../../../commons/CstDef';

export function getSgwConfBrgShowAllToBulkCmd(sgw_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_BRIDGE,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      sgw_id: sgw_id,
      data: null,
    },
  };

  return cmd;
}

export function getSgwConfBrgCreateToBulkCmd(sgw_id, data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_BRIDGE,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      sgw_id: sgw_id,
      data: data,
    },
  };

  cmd.content = getContentSgwConfBrgCreate(cmd.info);

  return cmd;
}

export function getSgwConfBrgDeleteToBulkCmd(sgw_id, data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_BRIDGE,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      sgw_id: sgw_id,
      data: data,
    },
  };

  cmd.content = getContentSgwConfBrgDelete(cmd.info);

  return cmd;
}

// content
export function getContentSgwConfBrgCreate(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', cmd: ' +
    String(info.data.cmd) +
    ', brg_id: ' +
    String(info.data.brg_id) +
    ', protocol: ' +
    String(info.data.protocol);
  return content;
}

export function getContentSgwConfBrgDelete(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', cmd: ' +
    String(info.data.cmd) +
    ', brg_id: ' +
    String(info.data.brg_id) +
    ', protocol: ' +
    String(info.data.protocol);
  return content;
}
