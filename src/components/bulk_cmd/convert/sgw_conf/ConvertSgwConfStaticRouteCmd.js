import * as CstDef from '../../../../commons/CstDef';

export function getSgwConfStaticRouteShowAllToBulkCmd(sgw_id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_STATIC_ROUTE,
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

export function getSgwConfStaticRouteCreateToBulkCmd(sgw_id, data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_STATIC_ROUTE,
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

  cmd.content = getContentSgwConfStaticRouteCreate(cmd.info);

  return cmd;
}

export function getSgwConfStaticRouteDeleteToBulkCmd(sgw_id, data) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SGW_CONF_STATIC_ROUTE,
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

  cmd.content = getContentSgwConfStaticRouteDelete(cmd.info);

  return cmd;
}

// content
export function getContentSgwConfStaticRouteCreate(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', cmd: ' +
    String(info.data.cmd) +
    ', vrf_id: ' +
    String(info.data.vrf_id) +
    ', ip_addr: ' +
    String(info.data.ip_addr) +
    ', net_mask: ' +
    String(info.data.net_mask) +
    ', gtw_ip_addr: ' +
    String(info.data.gtw_ip_addr) +
    ', gtw_intf_name: ' +
    String(info.data.gtw_intf_name) +
    ', tag: ' +
    String(info.data.tag) +
    ', distance: ' +
    String(info.data.distance) +
    ', desc: ' +
    String(info.data.desc);
  return content;
}

export function getContentSgwConfStaticRouteDelete(info) {
  let content =
    'gtw_id: ' +
    String(info.data.gtw_id) +
    ', cmd: ' +
    String(info.data.cmd) +
    ', vrf_id: ' +
    String(info.data.vrf_id) +
    ', ip_addr: ' +
    String(info.data.ip_addr) +
    ', net_mask: ' +
    String(info.data.net_mask) +
    ', gtw_ip_addr: ' +
    String(info.data.gtw_ip_addr) +
    ', gtw_intf_name: ' +
    String(info.data.gtw_intf_name) +
    ', tag: ' +
    String(info.data.tag) +
    ', distance: ' +
    String(info.data.distance) +
    ', desc: ' +
    String(info.data.desc);
  return content;
}
