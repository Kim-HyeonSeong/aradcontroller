import * as CstDef from '../../../../commons/CstDef';

export function getIvnfShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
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

export function getIvnfShowNewToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_NEW,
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

export function getIvnfCreateToBulkCmd(ivnf) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnf_id: ivnf.id,
      ivnf_name: ivnf.name,
      data: ivnf,
    },
  };

  cmd.content = getContentCreateIvnf(cmd.info);

  return cmd;
}

export function getIvnfDeleteToBulkCmd(ivnf) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnf_id: ivnf.id,
      ivnf_name: ivnf.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIvnf(cmd.info);

  return cmd;
}

export function getIvnfDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnf_id: info.data.ivrf_profile.id,
      ivnf_name: info.data.ivrf_profile.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIvnf(cmd.info);

  return cmd;
}

export function getIvnfModifyToBulkCmd(ivnf) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnf_id: ivnf.ivrf_profile.id,
      ivnf_name: ivnf.ivrf_profile.name,
      data: ivnf,
    },
  };

  cmd.content = getContentModifyIvnf(cmd.info);

  return cmd;
}

export function getIvnfCopyToBulkCmd(ivnf) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_COPY,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnf_id: ivnf.ivnfData.id,
      ivnf_name: ivnf.name,
      data: null,
    },
  };

  cmd.content = getContentCopyIvnf(cmd.info);

  return cmd;
}

export function getIvnfEnableToBulkCmd(flag, ivnf) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      ivnf_id: ivnf.id,
      ivnf_name: ivnf.name,
      data: {
        id_list: [],
      },
    },
  };

  cmd.info.data.id_list.push(String(ivnf.id));
  cmd.content = getContentEnableIvnf(cmd.info);

  return cmd;
}

export function getIvnfEnableToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNF,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: info,
  };

  if (info.flag) {
    info.flag = false;
  } else {
    info.flag = true;
  }

  cmd.content = getContentEnableIvnf(cmd.info);

  return cmd;
}

// content
export function getContentCreateIvnf(info) {
  let content =
    'ivrf_profile: {' +
    'id: ' +
    String(info.data.ivrf_profile.id) +
    ', name: ' +
    String(info.data.ivrf_profile.name) +
    ', server_type: ' +
    String(info.data.ivrf_profile.server_type) +
    ', client_type: ' +
    String(info.data.ivrf_profile.client_type) +
    ', desc: ' +
    String(info.data.ivrf_profile.desc) +
    ', range: ' +
    String(info.data.ivrf_profile.range) +
    '}, ' +
    'gtw: {' +
    'id: ' +
    String(info.data.gtw.id) +
    '}, ' +
    'server_info: {' +
    'id: ' +
    String(info.data.server_info.id) +
    '}, ' +
    'client_info: {' +
    'id: ' +
    String(info.data.client_info.id) +
    '} ';
  return content;
}

export function getContentDeleteIvnf(info) {
  let content = String(info.ivnf_name) + '(' + String(info.ivnf_id) + ')';
  return content;
}

export function getContentModifyIvnf(info) {
  let content =
    String(info.ivnf_name) +
    '(' +
    String(info.ivnf_id) +
    '). ' +
    'ivrf_profile: {' +
    'id: ' +
    String(info.data.ivrf_profile.id) +
    ', name: ' +
    String(info.data.ivrf_profile.name) +
    ', server_type: ' +
    String(info.data.ivrf_profile.server_type) +
    ', client_type: ' +
    String(info.data.ivrf_profile.client_type) +
    ', desc: ' +
    String(info.data.ivrf_profile.desc) +
    ', range: ' +
    String(info.data.ivrf_profile.range) +
    '}, ' +
    'gtw: {' +
    'id: ' +
    String(info.data.gtw.id) +
    '}, ' +
    'server_info: {' +
    'id: ' +
    String(info.data.server_info.id) +
    '}, ' +
    'client_info: {' +
    'id: ' +
    String(info.data.client_info.id) +
    '} ';
  return content;
}

export function getContentCopyIvnf(info) {
  let content =
    '복사.' + String(info.ivnf_name) + '(' + String(info.ivnf_id) + '). ';
  return content;
}

export function getContentEnableIvnf(info) {
  let content = '';
  if (info.flag) {
    content = '활성 ';
  } else {
    content = '비활성 ';
  }
  content +=
    String(info.ivnf_name) + '(' + String(info.ivnf_id) + '). ' + 'id_list: [';
  for (let id of info.data.id_list) {
    content += String(id) + ' ';
  }
  return content;
}
