import * as CstDef from '../../../../commons/CstDef';

export function getDvcShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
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
export function getDvcShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getDvcShowByNameToBulkCmd(name) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE_NAME,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_name: name,
      data: null,
    },
  };

  return cmd;
}

export function getDvcShowNewToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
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

export function getDvcExportToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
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

export function getDvcCreateToBulkCmd(dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc.device_info.dvc_id,
      dvc_name: dvc.device_info.dvc_nm,
      data: dvc,
    },
  };

  cmd.content = getContentDvcCreate(cmd.info);

  return cmd;
}

export function getDvcReplaceToBulkCmd(dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_REPLACE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: dvc,
    },
  };

  cmd.content = getContentDvcReplace(cmd.info);

  return cmd;
}

export function getDvcDeleteToBulkCmd(dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc.dvc_id,
      dvc_name: dvc.dvc_nm,
      data: null,
    },
  };

  cmd.content = getContentDvcDelete(cmd.info);

  return cmd;
}

export function getDvcDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: info.dvc_id,
      dvc_name: info.dvc_name,
      data: null,
    },
  };

  cmd.content = getContentDvcDelete(cmd.info);

  return cmd;
}

export function getDvcModifyToBulkCmd(dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc.device_info.dvc_id,
      dvc_name: dvc.device_info.dvc_nm,
      data: dvc,
    },
  };

  cmd.content = getContentDvcModify(cmd.info);

  return cmd;
}

export function getDvcRenameToBulkCmd(dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_RENAME,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc.dvc_id,
      dvc_name: dvc.dvc_nm,
      data: dvc,
    },
  };

  cmd.content = getContentDvcRename(cmd.info);

  return cmd;
}

export function getDvcRebootToBulkCmd(dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_REBOOT,
    fail: CstDef.BULK_FAIL_CONTINUE,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc.dvc_id,
      dvc_name: dvc.dvc_nm,
      data: {
        dvc_ids: [],
      },
    },
  };

  cmd.info.data.dvc_ids.push(dvc.dvc_id);
  cmd.content = getContentDvcReboot(cmd.info);

  return cmd;
}

export function getDvcRebootAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_CONTINUE,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: null,
    },
  };

  cmd.content = getContentDvcReboot(cmd.info);

  return cmd;
}

export function getDvcNetOperToBulkCmd(flag, dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_NETOPER,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      dvc_id: dvc.dvc_id,
      dvc_name: dvc.dvc_nm,
      data: {
        dvc_ids: [],
      },
    },
  };

  cmd.info.data.dvc_ids.push(dvc.dvc_id);
  cmd.content = getContentDvcNetOper(cmd.info);

  return cmd;
}

export function getDvcNetOperToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_NETOPER,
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

  cmd.content = getContentDvcNetOper(cmd.info);

  return cmd;
}

export function getDvcEnableToBulkCmd(flag, dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      dvc_id: dvc.dvc_id,
      dvc_name: dvc.dvc_nm,
      data: {
        id_list: [],
      },
    },
  };

  cmd.info.data.id_list.push(dvc.dvc_id);
  cmd.content = getContentDvcEnable(cmd.info);

  return cmd;
}

export function getDvcEnableToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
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

  cmd.content = getContentDvcEnable(cmd.info);

  return cmd;
}

export function getDvcLoginToBulkCmd(flag, dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_LOGIN,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      dvc_id: dvc.dvc_id,
      dvc_name: dvc.dvc_nm,
      data: {
        id_list: [],
      },
    },
  };

  cmd.info.data.id_list.push(dvc.dvc_id);
  cmd.content = getContentDvcLogin(cmd.info);

  return cmd;
}

export function getDvcLoginToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_LOGIN,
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

  cmd.content = getContentDvcLogin(cmd.info);

  return cmd;
}

export function getDvcAutoStartToBulkCmd(flag, dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_AUTO_START,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      data: { id_list : dvc.id_list },
    },
  };

  cmd.content = getContentDvcAutoStart(cmd.info);

  return cmd;
}

export function getDvcShowFeatureStsToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_FEATURE_STS,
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

export function getDvcMapIotToBulkCmd(dvc_nm, iot_nm, data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_name: dvc_nm,
      iot_name: iot_nm,
      data: data,
    },
  };

  cmd.content = getContentMapIotToDvc(cmd.info);

  if (cmd.info.data.idevice_id == null) {
    cmd.msg = 'IoT 디바이스 ID 업데이트 대기중';
  }

  return cmd;
}

export function getDvcImportToBulkCmd(file) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_IMPORT,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      file: file,
      data: null,
    },
  };

  cmd.content = getContentImportDvc(cmd.info);

  return cmd;
}

export function getDvcDownloadTemplateToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_TEMPLATE,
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

export function getDvcMoveToBulkCmd(dvc) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MOVE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvcg_id: dvc.dvcg_id,
      dvcg_name: dvc.dvcg_name,
      data: { id_list : dvc.id_list },
    },
  };

  cmd.content = getContentMoveDvc(cmd.info);

  return cmd;
}

export function getAddressingRuleSetDvc(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ADDRESSING_RULE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      set_id: info.set_id,
      set_name : info.set_name,
      dvc_id: info.dvc_id,
      dvc_nm: info.dvc_nm,
      data: null
    },
  };

  cmd.content = getContentAddressingRuleSetDvc(cmd.info);

  return cmd;
}

export function getLocationDeterminedResetDvc(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGW,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_LOCATION_DETERMINED_RESET,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: info.dvc_id,
      dvc_nm: info.dvc_nm,
      data: null
    },
  };

  cmd.content = getContentLocationDeterminedResetDvc(cmd.info);

  return cmd;
}

// content
export function getContentDvcCreate(info) {
  let content =
    'device_info: {' +
    'dvc_id: ' +
    String(info.data.device_info.dvc_id) +
    ', dvc_nm: ' +
    String(info.data.device_info.dvc_nm) +
    ', dvc_tp: ' +
    String(info.data.device_info.dvc_tp) +
    ', grp_id: ' +
    String(info.data.device_info.grp_id) +
    ', usr_id: ' +
    String(info.data.device_info.usr_id) +
    ', dvc_coa_ip: ' +
    String(info.data.device_info.dvc_coa_ip) +
    ', dvc_hoa_ip: ' +
    String(info.data.device_info.dvc_hoa_ip) +
    ', mtu: ' +
    String(info.data.device_info.mtu) +
    ', mobile: ' +
    String(info.data.device_info.mobile) +
    ', dsc: ' +
    String(info.data.device_info.dsc) +
    ', net_op_mode: ' +
    String(info.data.device_info.net_op_mode) +
    ', web_ssh_port: ' +
    String(info.data.device_info.web_ssh_port) +
    ', conn_limit: ' +
    String(info.data.device_info.conn_limit) +
    '}, location: {';
  
  if (info.data.device_info.location && Object.keys(info.data.device_info.location).length > 0) {
    const entries = Object.entries(info.data.device_info.location);
    for (let i = 0; i < entries.length; i++) {
      const [key, value] = entries[i];
      content += String(key) + ': ' + String(value);
      if (i < entries.length - 1) {
        content += ', ';
      }
    }
  }
  content += '}, ';
  
  content += 'vr_grp_list: [';
  for (let vrg of info.data.vr_grp_list) {
    content += '{vr_grp_id: ' + String(vrg.vr_grp_id) + '},';
  }
  content += '], ';
  content += 'policy_grp_list: [';
  for (let polg of info.data.policy_grp_list) {
    content += '{policy_grp_id: ' + String(polg.policy_grp_id) + '},';
  }
  content += '], ';
  content += 'idevice_list: [';
  for (let idevice of info.data.idevice_list) {
    content += '{id: ' + String(idevice.id) + ', mapped_vr_list:' + 
    JSON.stringify(idevice.mapped_vr_list) + ', location_determinant: ' + JSON.stringify(idevice.location_determinant) + '},';
  }
  content += '] ';
  return content;
}

export function getContentDvcDelete(info) {
  let content =
    String(info.dvc_name) +
    '(' +
    String(info.dvc_id.replace('000000000000000000000000', '')) +
    ')';
  return content;
}

export function getContentDvcModify(info) {
  let content =
    'device_info: {' +
    'dvc_id: ' +
    String(info.data.device_info.dvc_id) +
    ', dvc_nm: ' +
    String(info.data.device_info.dvc_nm) +
    ', dvc_tp: ' +
    String(info.data.device_info.dvc_tp) +
    ', grp_id: ' +
    String(info.data.device_info.grp_id) +
    ', usr_id: ' +
    String(info.data.device_info.usr_id) +
    ', dvc_coa_ip: ' +
    String(info.data.device_info.dvc_coa_ip) +
    ', dvc_hoa_ip: ' +
    String(info.data.device_info.dvc_hoa_ip) +
    ', mtu: ' +
    String(info.data.device_info.mtu) +
    ', mobile: ' +
    String(info.data.device_info.mobile) +
    ', dsc: ' +
    String(info.data.device_info.dsc) +
    ', net_op_mode: ' +
    String(info.data.device_info.net_op_mode) +
    ', web_ssh_port: ' +
    String(info.data.device_info.web_ssh_port) +
    ', conn_limit: ' +
    String(info.data.device_info.conn_limit) +
    '}, location: {';
  
  if (info.data.device_info.location && Object.keys(info.data.device_info.location).length > 0) {
    const entries = Object.entries(info.data.device_info.location);
    for (let i = 0; i < entries.length; i++) {
      const [key, value] = entries[i];
      content += String(key) + ': ' + String(value);
      if (i < entries.length - 1) {
        content += ', ';
      }
    }
  }
  content += '}, ';
  
  content += 'vr_grp_list: [';
  for (let vrg of info.data.vr_grp_list) {
    content += '{vr_grp_id: ' + String(vrg.vr_grp_id) + '},';
  }
  content += '], ';
  content += 'policy_grp_list: [';
  for (let polg of info.data.policy_grp_list) {
    content += '{policy_grp_id: ' + String(polg.policy_grp_id) + '},';
  }
  content += '], ';
  content += 'idevice_list: [';
  for (let idevice of info.data.idevice_list) {
    content += '{id: ' + String(idevice.id) + ', mapped_vr_list:' + JSON.stringify(idevice.mapped_vr_list) + ', location_determinant: ' + JSON.stringify(idevice.location_determinant) + '},';
  }
  content += '] ';
  return content;
}

export function getContentDvcRename(info) {
  let content =
    '이름 수정.' +
    'name: ' +
    String(info.data.dvc_nm)

    return content;
}

export function getContentDvcReboot(info) {
  let content = '재시작. ';
  if (info.data == null) {
    content += 'ALL';
  } else {
    content +=
      String(info.dvc_name) +
      '(' +
      String(info.dvc_id.replace('000000000000000000000000', '')) +
      '). ' +
      'dvc_ids: ';
    for (let id of info.data.dvc_ids) {
      content += String(id) + ' ';
    }
  }
  return content;
}

export function getContentDvcNetOper(info) {
  let content = '';
  if (info.flag) {
    content = 'Bridge. ';
  } else {
    content = 'Route. ';
  }
  content +=
    String(info.dvc_name) +
    '(' +
    String(info.dvc_id.replace('000000000000000000000000', '')) +
    '). ' +
    'dvc_ids: ';
  for (let id of info.data.dvc_ids) {
    content += String(id) + ' ';
  }
  return content;
}

export function getContentDvcEnable(info) {
  let content = '';
  if (info.flag) {
    content = '활성. ';
  } else {
    content = '비활성. ';
  }
  content +=
    String(info.dvc_name) +
    '(' +
    String(info.dvc_id.replace('000000000000000000000000', '')) +
    '). ' +
    'id_list: ';
  for (let id of info.data.id_list) {
    content += String(id) + ' ';
  }
  return content;
}

export function getContentDvcLogin(info) {
  let content = '';
  if (info.flag) {
    content = '로그인. ';
  } else {
    content = '로그아웃. ';
  }
  content +=
    String(info.dvc_name) +
    '(' +
    String(info.dvc_id.replace('000000000000000000000000', '')) +
    '). ' +
    'id_list: ';
  for (let id of info.data.id_list) {
    content += String(id) + ' ';
  }
  return content;
}

export function getContentDvcAutoStart(info) {
  let content = '';
  content = '자동시작 ';
  if (info.flag) {
    content += 'ON. ';
  } else {
    content += 'OFF. ';
  }
  content +=
    'id_list: [';
    for (let id of info.data.id_list) {
      content += String(id) + ', ';
    }
    content += ']';
  return content;
}

export function getContentMapIotToDvc(info) {
  let content =
    'MAP ' +
    String(info.iot_name) +
    ' to ' +
    String(info.dvc_name) +
    ', dvc_id: ' +
    String(info.data.device_id) +
    ', iot_id: ' +
    String(info.data.idevice_id);
  return content;
}

export function getContentDvcReplace(info) {
  let content =
    'src_id: ' +
    String(info.data.src_id) +
    ', dst_id: ' +
    String(info.data.dst_id);
  return content;
}

export function getContentImportDvc(info) {
  let content =
    'file: {' +
    'name: ' +
    String(info.file.name) +
    ', size: ' +
    String(info.file.size) +
    ', type: ' +
    String(info.file.type) +
    '} ';

  return content;
}

export function getContentMoveDvc(info) {
    let content =
    'Move  ' +
        String(info.dvcg_name) +
        '(' + String(info.dvcg_id) +
        '). ' +
        'id_list: [';
    for (let id of info.data.id_list) {
      content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentAddressingRuleSetDvc(info) {
  let content = 'Addressing Rule Set. ';
  content +=
    'Rule set_id: ' +
    String(info.set_id) +
    ', set_name: ' +
    String(info.set_name) +
    ', dvc_id: ' +
    String(info.dvc_id) +
    ', dvc_nm: ' +
    String(info.dvc_nm);
  return content;
}

export function getContentLocationDeterminedResetDvc(info) {
  let content = 'Location Determined Reset. ';
  content +=
    'dvc_id: ' +
    String(info.dvc_id) +
    ', dvc_nm: ' +
    String(info.dvc_nm);
  return content;
}