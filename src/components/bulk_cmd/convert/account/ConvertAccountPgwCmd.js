import * as CstDef from '../../../../commons/CstDef';

export function getAccPgwShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_PGW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: null,
    },
  };

  return cmd;
}

export function getAccPgwShowDefToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_PGW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_DEF,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: null,
    },
  };

  return cmd;
}

export function getAccPgwExportToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_PGW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_EXPORT,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: null,
    },
  };

  return cmd;
}

export function getAccPgwCreateToBulkCmd(acc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_PGW,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: acc,
    },
  };

  cmd.content = getContentCreateAccPgw(cmd.info);

  return cmd;
}

export function getAccPgwDeleteToBulkCmd(acc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_PGW,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      acc_id: acc.UsrID,
      acc_login_id: acc.UsrLgnID,
      acc_name: acc.UsrNm,
      data: null,
    },
  };

  cmd.content = getContentDeleteAccPgw(cmd.info);

  return cmd;
}

export function getAccPgwDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_PGW,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      acc_id: info.data.usr_id,
      acc_login_id: info.data.usr_lgn_id,
      acc_name: info.data.usr_nm,
      data: null,
    },
  };

  cmd.content = getContentDeleteAccPgw(cmd.info);

  return cmd;
}

export function getAccPgwModifyToBulkCmd(acc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      acc_id: acc.usr_id,
      acc_login_id: acc.usr_lgn_id,
      data: acc,
    },
  };

  cmd.content = getContentModifyAccPgw(cmd.info);

  return cmd;
}

// content
export function getContentCreateAccPgw(info) {
  let content =
    'usr_id: ' +
    String(info.data.usr_id) +
    ', usr_lgn_id: ' +
    String(info.data.usr_lgn_id) +
    ', usr_nm: ' +
    String(info.data.usr_nm) +
    ', pwd: ' +
    String(info.data.pwd);
  return content;
}

export function getContentDeleteAccPgw(info) {
  let content =
    String(info.acc_name) +
    '(' +
    String(info.acc_login_id) +
    ', ' +
    String(info.acc_id) +
    ')';
  return content;
}

export function getContentModifyAccPgw(info) {
  let content = String(info.acc_login_id) + '(' + String(info.acc_id) + '). ';
  content +=
    'usr_id: ' +
    String(info.data.usr_id) +
    ', usr_lgn_id: ' +
    String(info.data.usr_lgn_id) +
    ', usr_nm: ' +
    String(info.data.usr_nm) +
    ', pwd: ' +
    String(info.data.pwd);
  return content;
}
