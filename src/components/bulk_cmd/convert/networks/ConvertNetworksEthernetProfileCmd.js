import * as CstDef from '../../../../commons/CstDef';

export function getEthProfileShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE,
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

export function getEthProfileShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getEthProfileModifyToBulkCmd(id, profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: id,
      data: profile,
    },
  };

  cmd.content = getContentModifyEthProfile(cmd.info);

  return cmd;
}

export function getEthProfileMapServerToBulkCmd(id, eth_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: id,
      eth_id: eth_id,
      data: null,
    },
  };

  cmd.content = getContentMapServerToEthProfile(cmd.info);

  return cmd;
}

// content
export function getContentModifyEthProfile(info) {
  let content =
    String(info.profile_id) +
    '. ' +
    'uuid: ' +
    String(info.data.uuid) +
    ', active: ' +
    String(info.data.active) +
    ', profile_name: ' +
    String(info.data.profile_name) +
    ', default_access: [' +
    ']';
  content += ', additional_access: [';
  for (let acl of info.data.additional_access) {
    content +=
      '{prof_id: ' +
      String(acl.prof_id) +
      ', order_no: ' +
      String(acl.order_no) +
      ', enable: ' +
      String(acl.enable) +
      ', name: ' +
      String(acl.name) +
      ', protocol: ' +
      String(acl.protocol) +
      ', action: ' +
      String(acl.action) +
      ', src_ip_addr: ' +
      String(acl.src_ip_addr) +
      ', src_port: ' +
      String(acl.src_port) +
      ', dst_ip_addr: ' +
      String(acl.dst_ip_addr) +
      ', dst_port: ' +
      String(acl.dst_port) +
      ', service_desc: ' +
      String(acl.service_desc) +
      ', action: ' +
      String(acl.action) +
      '},';
  }
  content += ']';
  content += ', used_by: ' + String(info.data.used_by);
  return content;
}

export function getContentMapServerToEthProfile(info) {
  let content = String(info.profile_id) + ', ' + String(info.eth_id);
  return content;
}
