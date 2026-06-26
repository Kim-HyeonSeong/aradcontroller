import * as CstDef from '../../../../commons/CstDef';

export function getAccWebShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_WEB,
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

export function getAccWebExportToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_WEB,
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

export function getAccWebVerifyToBulkCmd(acc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_WEB,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_VERIFY_PWD,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: acc,
    },
  };

  cmd.content = getContentVerifyAccWeb(cmd.info);

  return cmd;
}

export function getAccWebCreateToBulkCmd(acc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_WEB,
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

  cmd.content = getContentCreateAccWeb(cmd.info);

  return cmd;
}

export function getAccWebDeleteToBulkCmd(acc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_WEB,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      acc_id: acc.admin_id,
      acc_login_id: acc.admin_login_id,
      acc_name: acc.admin_name,
      data: null,
    },
  };

  cmd.content = getContentDeleteAccWeb(cmd.info);

  return cmd;
}

export function getAccWebDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_WEB,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      acc_id: info.data.admin_id,
      acc_login_id: info.data.admin_login_id,
      acc_name: info.data.admin_name,
      data: null,
    },
  };

  cmd.content = getContentDeleteAccWeb(cmd.info);

  return cmd;
}

export function getAccWebModifyToBulkCmd(acc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_WEB,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      acc_id: acc.admin_id,
      acc_login_id: acc.admin_login_id,
      acc_name: acc.admin_name,
      data: acc,
    },
  };

  cmd.content = getContentModifyAccWeb(cmd.info);

  return cmd;
}

export function getAccWebLockToBulkCmd(flag, id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_ACC_WEB,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_LOCK,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      acc_id: id,
      data: null,
    },
  };

  cmd.content = getContentLockAccWeb(cmd.info);

  return cmd;
}

// content
export function getContentCreateAccWeb(info) {
  let content =
    'admin_id: ' +
    String(info.data.admin_id) +
    ', admin_login_id: ' +
    String(info.data.admin_login_id) +
    ', admin_login_password: ' +
    String(info.data.admin_login_password) +
    ', admin_name: ' +
    String(info.data.admin_name) +
    ', admin_type: ' +
    String(info.data.admin_type) +
    ', dft_id: ' +
    String(info.data.dft_id) +
    ', dft_password: ' +
    String(info.data.dft_password) +
    ', expire_date: ' +
    String(info.data.expire_date) +
    ', mobile: ' +
    String(info.data.mobile) +
    ', permission: ' +
    String(info.data.permission) +
    ', use_ip_permit: ' +
    String(info.data.use_ip_permit) +
    ', permit_ip: ' +
    String(info.data.permit_ip);

  return content;
}

export function getContentDeleteAccWeb(info) {
  let content =
    String(info.acc_name) +
    '(' +
    String(info.acc_login_id) +
    ', ' +
    String(info.acc_id) +
    ')';
  return content;
}

export function getContentModifyAccWeb(info) {
  let content =
    'admin_id: ' +
    String(info.data.admin_id) +
    ', admin_login_id: ' +
    String(info.data.admin_login_id) +
    ', admin_login_password: ' +
    String(info.data.admin_login_password) +
    ', admin_name: ' +
    String(info.data.admin_name) +
    ', admin_type: ' +
    String(info.data.admin_type) +
    ', dft_id: ' +
    String(info.data.dft_id) +
    ', dft_password: ' +
    String(info.data.dft_password) +
    ', expire_date: ' +
    String(info.data.expire_date) +
    ', mobile: ' +
    String(info.data.mobile) +
    ', permission: ' +
    String(info.data.permission) +
    ', use_ip_permit: ' +
    String(info.data.use_ip_permit) +
    ', permit_ip: ' +
    String(info.data.permit_ip);

  return content;
}

export function getContentVerifyAccWeb(info) {
  let content =
    'admin_id: ' +
    String(info.data.id) +
    ', admin_login_password: ' +
    String(info.data.pw) 

  return content;
}

export function getContentLockAccWeb(info) {
  let content = '';
  if (info.flag) {
    content = 'LOCK. ';
  } else {
    content = 'UNLOCK. ';
  }
  content += String(info.acc_id);

  return content;
}
