import * as CstDef from '../../../../commons/CstDef';

export function getSgwConfVlanShowAllToBulkCmd(sgw_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_VLAN,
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

export function getSgwConfVlanMbrShowAllToBulkCmd(sgw_id, vlan_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_VLAN,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      sgw_id: sgw_id,
      vlan_id: vlan_id,
      data: null,
    },
  };

  return cmd;
}

export function getSgwConfVlanCreateToBulkCmd(sgw_id, data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_VLAN,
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

  cmd.content = getContentSgwConfVlanCreate(cmd.info);

  return cmd;
}

export function getSgwConfVlanDeleteToBulkCmd(sgw_id, data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_VLAN,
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

  cmd.content = getContentSgwConfVlanDelete(cmd.info);

  return cmd;
}

export function getSgwConfVlanMbrMapToBulkCmd(data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_VLAN,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      sgw_id: data.gtw_id,
      data: data,
    },
  };

  cmd.content = getContentSgwConfVlanMbrMap(cmd.info);

  return cmd;
}

export function getSgwConfVlanMbrUnmapToBulkCmd(data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_VLAN,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      sgw_id: data.gtw_id,
      data: data,
    },
  };

  cmd.content = getContentSgwConfVlanMbrUnmap(cmd.info);
  return cmd;
}

// content
export function getContentSgwConfVlanCreate(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', cmd: ' +
    String(info.data.cmd) +
    ', vlan_id' +
    String(info.data.vlan_id) +
    ', brg_id: ' +
    String(info.data.brg_id);
  return content;
}

export function getContentSgwConfVlanDelete(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', cmd: ' +
    String(info.data.cmd) +
    ', vlan_id: ' +
    String(info.data.vlan_id) +
    ', brg_id: ' +
    String(info.data.brg_id);
  return content;
}

export function getContentSgwConfVlanMbrMap(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', cmd: ' +
    String(info.data.cmd) +
    ', vlan_id: ' +
    String(info.data.vlan_id) +
    ', brg_id: ' +
    String(info.data.brg_id) +
    ', intf_list: [';
  for (let intf of info.data.intf_list) {
    content += String(intf) + ', ';
  }
  content += ']';
  return content;
}

export function getContentSgwConfVlanMbrUnmap(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', cmd: ' +
    String(info.data.cmd) +
    ', vlan_id' +
    String(info.data.vlan_id) +
    ', brg_id: ' +
    String(info.data.brg_id) +
    ', intf_list: [';
  for (let intf of info.data.intf_list) {
    content += String(intf) + ', ';
  }
  content += ']';
  return content;
}
