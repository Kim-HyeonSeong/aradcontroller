import * as CstDef from '../../../../commons/CstDef';

export function getIvnfgShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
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

export function getIvnfgShowNewToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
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

export function getIvnfgShowSgwToBulkCmd(type, sgw_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAP_SGW,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      type: type,
      sgw_id: sgw_id,
      data: null,
    },
  };

  return cmd;
}

export function getIvnfgCreateToBulkCmd(ivnfg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnfg_id: ivnfg.ivrf_group.id,
      ivnfg_name: ivnfg.ivrf_group.name,
      data: ivnfg,
    },
  };

  cmd.content = getContentCreateIvnfg(cmd.info);

  return cmd;
}

export function getIvnfgDeleteToBulkCmd(ivnfg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnfg_id: ivnfg.id,
      ivnfg_name: ivnfg.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIvnfg(cmd.info);

  return cmd;
}

export function getIvnfgDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnfg_id: info.ivnfg_id,
      ivnfg_name: info.ivnfg_name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIvnfg(cmd.info);

  return cmd;
}

export function getIvnfgModifyToBulkCmd(ivnfg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnfg_id: ivnfg.ivrf_group.id,
      ivnfg_name: ivnfg.ivrf_group.name,
      data: ivnfg,
    },
  };

  cmd.content = getContentModifyIvnfg(cmd.info);

  return cmd;
}

export function getIvnfgCopyToBulkCmd(ivnfg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_COPY,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ivnfg_id: ivnfg.ivnfgData.id,
      ivnfg_name: ivnfg.name,
      data: null,
    },
  };

  cmd.content = getContentCopyIvnfg(cmd.info);

  return cmd;
}

export function getIvnfgEnableToBulkCmd(flag, ivnfg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      ivnfg_id: ivnfg.id,
      ivnfg_name: ivnfg.name,
      data: {
        id_list: [],
      },
    },
  };

  cmd.info.data.id_list.push(String(ivnfg.id));
  cmd.content = getContentEnableIvnfg(cmd.info);

  return cmd;
}

export function getIvnfgEnableToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IVNFG,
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

  cmd.content = getContentEnableIvnfg(cmd.info);

  return cmd;
}

// content
export function getContentCreateIvnfg(info) {
  let content =
    'ivrf_group: {' +
    'id: ' +
    String(info.data.ivrf_group.id) +
    ', name: ' +
    String(info.data.ivrf_group.name) +
    ', type: ' +
    String(info.data.ivrf_group.type) +
    ', desc: ' +
    String(info.data.ivrf_group.desc) +
    '}, ' +
    'gtw: {' +
    'id: ' +
    String(info.data.gtw.id) +
    '}, ' +
    'vr_list: [';
  for (let vr of info.data.vr_list) {
    content += '{id: ' + String(vr.id) + ', name: ' + String(vr.name) + '},';
  }
  content += ']';
  return content;
}

export function getContentDeleteIvnfg(info) {
  let content = String(info.ivnfg_name) + '(' + String(info.ivnfg_id) + ')';
  return content;
}

export function getContentModifyIvnfg(info) {
  let content =
    String(info.ivnfg_name) +
    '(' +
    String(info.ivnfg_id) +
    '). ' +
    'ivrf_group: {' +
    'id: ' +
    String(info.data.ivrf_group.id) +
    ', name: ' +
    String(info.data.ivrf_group.name) +
    ', type: ' +
    String(info.data.ivrf_group.type) +
    ', desc: ' +
    String(info.data.ivrf_group.desc) +
    '}, ' +
    'gtw: {' +
    'id: ' +
    String(info.data.gtw.id) +
    '}, ' +
    'vr_list: [';
  for (let vr of info.data.vr_list) {
    content += '{id: ' + String(vr.id) + ', name: ' + String(vr.name) + '},';
  }
  content += ']';
  return content;
}

export function getContentCopyIvnfg(info) {
  let content =
    '복사. ' + String(info.ivnfg_name) + '(' + String(info.ivnfg_id) + '). ';
  return content;
}

export function getContentEnableIvnfg(info) {
  let content = '';
  if (info.flag) {
    content = '활성 ';
  } else {
    content = '비활성 ';
  }
  content +=
    String(info.ivnfg_name) +
    '(' +
    String(info.ivnfg_id) +
    '). ' +
    'id_list: [';
  for (let id of info.data.id_list) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}
