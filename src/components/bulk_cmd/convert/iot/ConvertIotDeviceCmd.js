import * as CstDef from '../../../../commons/CstDef';

export function getIotShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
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

export function getIotShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      iot_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getIotExistNameToBulkCmd(id, name) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_EXIST_NAME,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      iot_id: id,
      iot_name: name,
      data: null,
    },
  };

  return cmd;
}

export function getIotExistIpToBulkCmd(ip, prefix) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_EXIST_IP,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      ip: ip,
      prefix: prefix,
      data: null,
    },
  };

  return cmd;
}

export function getIotShowMapDvcToBulkCmd(dvc_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc_id,
      data: null,
    },
  };

  return cmd;
}

export function getIotShowUnmapDvcToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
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

export function getIotCreateToBulkCmd(iot) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      //iot_id: iot.id,
      //iot_name: iot.name,
      data: iot,
    },
  };

  cmd.content = getContentCreateIot(cmd.info);

  return cmd;
}

export function getIotDeleteToBulkCmd(iot) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_CONTINUE,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      iot_id: iot.id,
      iot_name: iot.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIot(cmd.info);

  return cmd;
}

export function getIotDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      iot_id: info.iot_id,
      iot_name: info.iot_name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIot(cmd.info);

  return cmd;
}

export function getIotModifyToBulkCmd(iot) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      iot_id: iot.id,
      iot_name: iot.name,
      data: iot,
    },
  };

  cmd.content = getContentModifyIot(cmd.info);

  return cmd;
}

export function getIotEnableToBulkCmd(flag, iot) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      iot_id: iot.id,
      iot_name: iot.name,
      data: {
        id_list: [],
      },
    },
  };

  cmd.info.data.id_list.push(String(iot.id));
  cmd.content = getContentIotEnable(cmd.info);

  return cmd;
}

export function getIotEnableToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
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

  cmd.content = getContentIotEnable(cmd.info);

  return cmd;
}

export function getMapIoTtoVrToBulkCmd(iot) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      iot_id: iot.id,
      iot_name: iot.name,
      data: iot.data,
    },
  };

  cmd.content = getContentMapIoTtoVr(cmd.info);

  return cmd;
}

export function getIotShowBsmCfgToBulkCmd(cfg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_BSM_CONFIG,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      addr_params: cfg.addr_params,
      data: null,
    },
  };

  return cmd;
}

export function getIotModifyBsmCfgToBulkCmd(name, cfg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_BSM_CONFIG,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_name: name,
      data: cfg,
    },
  };

  cmd.content = getContentModifyIotBsmCfg(cmd.info);

  return cmd;
}

export function getIotShowBsmStsToBulkCmd(sts) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_BSM_STATUS,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      addr_params: sts.addr_params,
      data: null,
    },
  };

  return cmd;
}

export function getIotUnlockBsmToBulkCmd(data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_BSM_UNLOCK,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: data,
    },
  };

  cmd.content = getContentUnlockIotBsm(cmd.info);

  return cmd;
}

export function getIotDownloadBsmTemplateToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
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

export function getIotExportBsmCfgToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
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

export function getIotShowMacFilterStsToBulkCmd(dvc_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAC_FILTER_STATUS,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc_id,
      data: null,
    },
  };

  return cmd;
}

export function getIotDeleteMacFilterStsToBulkCmd(dvc_id, dvc_name, sts) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION_MAC_FILTER_STATUS,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc_id,
      dvc_name: dvc_name,
      data: sts,
    },
  };

  cmd.content = getContentDeleteIotMacFilterSts(cmd.info);

  return cmd;
}

export function getIotShowMacFilterCfgToBulkCmd(dvc_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAC_FILTER_CONFIG,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc_id,
      data: null,
    },
  };

  return cmd;
}

export function getIotModifyMacFilterCfgToBulkCmd(dvc_id, dvc_name, cfg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IOT,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAC_FILTER_CONFIG,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvc_id: dvc_id,
      dvc_name: dvc_name,
      data: cfg,
    },
  };

  cmd.content = getContentModifyIotMacFilterCfg(cmd.info);

  return cmd;
}

// content
export function getContentCreateIot(info) {
  let content =
    'name: ' +
    String(info.data.name) +
    ', id: ' +
    String(info.data.id) +
    ', ip: ' +
    String(info.data.ip) +
    ', netmask: ' +
    String(info.data.netmask) +
    ', monitoring: ' +
    String(info.data.monitoring) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentDeleteIot(info) {
  let content = String(info.iot_name) + '(' + String(info.iot_id) + ')';
  return content;
}

export function getContentModifyIot(info) {
  let content =
    String(info.iot_name) +
    '(' +
    String(info.iot_id) +
    '). ' +
    'name: ' +
    String(info.data.name) +
    ', id: ' +
    String(info.data.id) +
    ', ip: ' +
    String(info.data.ip) +
    ', netmask: ' +
    String(info.data.netmask) +
    ', monitoring: ' +
    String(info.data.monitoring) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentIotEnable(info) {
  let content = '';
  if (info.flag) {
    content = '활성. ';
  } else {
    content = '비활성. ';
  }
  content +=
    String(info.iot_name) + '(' + String(info.iot_id) + '). ' + 'id_list: [';
  for (let id of info.data.id_list) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentMapIoTtoVr(info) {
  let content =
    String(info.iot_name) +
    '(' +
    String(info.iot_id) +
    '), ' +
    'ids: [';
    for (let id of info.data.ids) {
      content += String(id) + ', ';
    } 
  content += ']';
  return content;
}

export function getContentModifyIotBsmCfg(info) {
  let content =
    String(info.dvc_name) +
    '. device_id: ' +
    String(info.data.device_id.replace('000000000000000000000000', '')) +
    ', use_block_steal_mac: ' +
    String(info.data.use_block_steal_mac) +
    ', check_period: ' +
    String(info.data.check_period) +
    ', check_threshold: ' +
    String(info.data.check_threshold) +
    ', release_period: ' +
    String(info.data.release_period) +
    ', idevice_config_list: [';
  for (let iot of info.data.idevice_config_list) {
    content +=
      '{ip_string: ' +
      String(iot.ip_string) +
      ', ip: ' +
      String(iot.ip) +
      ', os: ' +
      String(iot.os) +
      ', port_list: [';
    for (let port of iot.port_list) {
      content += String(port) + ', ';
    }
    content += ']}';
  }
  content += ']';
  return content;
}

export function getContentUnlockIotBsm(info) {
  let content = 'ip: ' + String(info.data.ip);
  return content;
}

export function getContentDeleteIotMacFilterSts(info) {
  let content = String(info.dvc_name) + '. mac_filter_id_list: [';
  for (let id of info.data.mac_filter_id_list) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentModifyIotMacFilterCfg(info) {
  let content = String(info.dvc_name) + '. ';
  content +=
    'active: ' +
    String(info.data.active) +
    ', mode: ' +
    String(info.data.mode) +
    ', mac_list: [';
  for (let item of info.data.mac_list) {
    content +=
      '{device_mac_addr: ' +
      String(item.device_mac_addr) +
      ', permit_or_drop: ' +
      String(item.permit_or_drop) +
      '},';
  }
  content += ']';
  return content;
}
