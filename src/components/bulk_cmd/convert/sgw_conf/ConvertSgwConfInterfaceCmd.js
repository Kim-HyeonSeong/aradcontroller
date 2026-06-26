import * as CstDef from '../../../../commons/CstDef';

export function getSgwConfIntfShowAllToBulkCmd(sgw_id, intf_type) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_INTF,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      sgw_id: sgw_id,
      intf_type: intf_type,
      data: null,
    },
  };

  return cmd;
}

export function getSgwConfIntfModifyToBulkCmd(intf) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_INTF,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      sgw_id: intf.gtw_id,
      intf_name: intf.intf_name,
      data: intf,
    },
  };

  cmd.content = getContentSgwConfIntfModify(cmd.info);

  return cmd;
}

// content
export function getContentSgwConfIntfModify(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', intf_name: ' +
    String(info.data.intf_name) +
    ', vrf_id: ' +
    String(info.data.vrf_id) +
    ', conf_speed: ' +
    String(info.data.conf_speed) +
    ', enable_spn: ' +
    String(info.data.enable_spn) +
    ', enable: ' +
    String(info.data.enable) +
    ', conf_duplex: ' +
    String(info.data.conf_duplex) +
    ', switch_mode: ' +
    String(info.data.switch_mode) +
    ', brg_id: ' +
    String(info.data.brg_id) +
    ', mtu: ' +
    String(info.data.mtu) +
    ', ip_type: ' +
    String(info.data.ip_type) +
    ', ip_addr: ' +
    String(info.data.ip_addr) +
    ', prefix_len: ' +
    String(info.data.prefix_len) +
    ', desc: ' +
    String(info.data.desc);
  return content;
}
