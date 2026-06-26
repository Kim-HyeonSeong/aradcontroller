import * as CstDef from '../../../../commons/CstDef';

export function getDvcConfUserAddShowAllToBulkCmd(dvc_id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_PGW_CONF_ADDIFUNC,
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

export function getDvcConfUserAddModifyToBulkCmd(data) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_PGW_CONF_ADDIFUNC,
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
  
    cmd.content = getContentDvcConfUserAddModify(cmd.info);
  
    return cmd;
}
  
// content
export function getContentDvcConfUserAddModify(info) {
    let content =
        'dvc_id: ' +
        String(info.data.dvc_id) +
        ', log_server_use: ' +
        String(info.data.log_server_use) +
        ', log_server_ip_addr: ' +
        String(info.data.log_server_ip_addr) +
        ', log_server_port: ' +
        String(info.data.log_server_port) +
        ', tnl_mode: ' +
        String(info.data.tnl_mode) +
        ', nat_use: ' +
        String(info.data.nat_use) +
        ', mgmt_ip_addr: ' +
        String(info.data.mgmt_ip_addr) +
        ', auto_sync_use: ' +
        String(info.data.auto_sync_use) +
        ', auto_sync_threshold: ' +
        String(info.data.auto_sync_threshold) +
        ', health_gw_use: ' +
        String(info.data.health_gw_use) +
        ', health_gw_period: ' +
        String(info.data.health_gw_period) +
        ', health_gw_threshold: ' +
        String(info.data.health_gw_threshold) +
        ', ideviced_use: ' +
        String(info.data.ideviced_use) +
        ', ideviced_arp_no_reply: ' +
        String(info.data.ideviced_arp_no_reply) +
        ', ideviced_filter_add_or_del: ' +
        String(info.data.ideviced_filter_add_or_del) +
        ', ideviced_filter_from_addr: ' +
        String(info.data.ideviced_filter_from_addr) +
        ', ideviced_filter_from_prefix: ' +
        String(info.data.ideviced_filter_from_prefix) +
        ', ideviced_filter_to_addr: ' +
        String(info.data.ideviced_filter_to_addr) +
        ', ideviced_filter_to_prefix: ' +
        String(info.data.ideviced_filter_to_prefix);
    return content;
}