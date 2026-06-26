import * as CstDef from '../../../../commons/CstDef';

export function getEthShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET,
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

export function getEthShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      eth_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getEthModifyToBulkCmd(id, eth) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      eth_id: id,
      data: eth,
    },
  };

  cmd.content = getContentModifyEth(cmd.info);

  return cmd;
}

// content
export function getContentModifyEth(info) {
  let content =
    String(info.eth_id) +
    '. ' +
    'uuid: ' +
    String(info.data.uuid) +
    ', intf_type: ' +
    String(info.data.intf_type) +
    ', intf_desc: ' +
    String(info.data.intf_desc) +
    ', intf_mtu: ' +
    String(info.data.intf_mtu) +
    ', eth_info: {' +
    'link_state: ' +
    String(info.data.eth_info.link_state) +
    ', selected_mode: ' +
    String(info.data.eth_info.selected_mode) +
    '}, ' +
    'ipv4_config: {' +
    'enable_dhcp: ' +
    String(info.data.ipv4_config.enable_dhcp);
  content += ', ip_addr_infos: [';
  for (let ipv4 of info.data.ipv4_config.ip_addr_infos) {
    content +=
      '{ip_addr: ' +
      String(ipv4.ip_addr) +
      ', net_mask: ' +
      String(ipv4.net_mask) +
      '},';
  }
  content += ']';
  content +=
    ', gateway: ' +
    String(info.data.ipv4_config.gateway) +
    ', dns: ' +
    String(info.data.ipv4_config.dns);
  content += ', route_infos: [';
  for (let route of info.data.ipv4_config.route_infos) {
    content +=
      '{ip_addr: ' +
      String(route.ip_addr) +
      ', net_mask: ' +
      String(route.net_mask) +
      ', gateway: ' +
      String(route.gateway) +
      ', metric: ' +
      String(route.metric) +
      '},';
  }
  content += ']';
  content += ', mgmt_profile: {' + '}';
  return content;
}
