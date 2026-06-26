import * as CstDef from '../../../../commons/CstDef';

export function getDvcConfNetEnvShowAllToBulkCmd(dvc_id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_PGW_CONF_NETENV,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION,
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

export function getDvcConfNetEnvModifyToBulkCmd(data) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_PGW_CONF_NETENV,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            dvc_id: data.dvc_id,
            data: data,
        },
    };
  
    cmd.content = getContentDvcConfNetEnvfModify(cmd.info);
  
    return cmd;
}
  
// content
export function getContentDvcConfNetEnvfModify(info) {
    let content =
        'dvc_id: ' +
        String(info.data.dvc_id) +
        ', wan_type: ' +
        String(info.data.wan_type) +
        ', wan_ip_addr: ' +
        String(info.data.wan_ip_addr) +
        ', wan_net_mask: ' +
        String(info.data.wan_net_mask) +
        ', wan_gw_ip_addr: ' +
        String(info.data.wan_gw_ip_addr) +
        ', lan_ip_addr: ' +
        String(info.data.lan_ip_addr) +
        ', lan_net_mask: ' +
        String(info.data.lan_net_mask) +
        ', lan_gw_ip_addr: ' +
        String(info.data.lan_gw_ip_addr) +
        ', ssh_password: ' +
        String(info.data.ssh_password) +
        ', ssh_port: ' +
        String(info.data.ssh_port) +
        ', ssh_web_port: ' +
        String(info.data.ssh_web_port) +
        ', dhcp_server_status: ' +
        String(info.data.dhcp_server_status) +
        ', dhcp_server_enable: ' +
        String(info.data.dhcp_server_enable) +
        ', dhcp_server_begin_ip_addr: ' +
        String(info.data.dhcp_server_begin_ip_addr) +
        ', dhcp_server_end_ip_addr: ' +
        String(info.data.dhcp_server_end_ip_addr) +
        ', dhcp_server_lease_time: ' +
        String(info.data.dhcp_server_lease_time);
    return content;
}