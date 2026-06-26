import * as CstDef from '../../../../commons/CstDef';

export function getDvcConfLoginOptShowAllToBulkCmd(dvc_id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_PGW_CONF_LOGINOPT,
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

export function getDvcConfLoginOptModifyToBulkCmd(data) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_PGW_CONF_LOGINOPT,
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
  
    cmd.content = getContentDvcConfLoginOptModify(cmd.info);
  
    return cmd;
}
  
// content
export function getContentDvcConfLoginOptModify(info) {
    let content =
        'dvc_id: ' +
        String(info.data.dvc_id) +
        ', user_id: ' +
        String(info.data.user_id) +
        ', user_password: ' +
        String(info.data.user_password) +
        ', use_dtls: ' +
        String(info.data.use_dtls) +
        ', auto_start: ' +
        String(info.data.auto_start) +
        ', del_dft_gw: ' +
        String(info.data.del_dft_gw) +
        ', del_dft_gw_apply: ' +
        String(info.data.del_dft_gw_apply) +
        ', cont_ip_addr1: ' +
        String(info.data.cont_ip_addr1) +
        ', cont_ip_addr2: ' +
        String(info.data.cont_ip_addr2) +
        ', cont_ip_addr3: ' +
        String(info.data.cont_ip_addr3) +
        ', login_retry_intv: ' +
        String(info.data.login_retry_intv) +
        ', login_retry_max: ' +
        String(info.data.login_retry_max) +
        ', login_retry_reboot: ' +
        String(info.data.login_retry_reboot) +
        ', login_auto_stop: ' +
        String(info.data.login_auto_stop) +
        ', lac_reboot_theshold: ' +
        String(info.data.lac_reboot_theshold);
    return content;
}