import * as CstDef from '../../../../commons/CstDef';

export function getImgPgwShowAllToBulkCmd(dvc_type) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_IMG_PGW,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            dvc_type: dvc_type,
            data: null,
        },
    };

    return cmd;
}

export function getImgPgwCreateToBulkCmd(fw, file) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_IMG_PGW,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            fw: fw,
            file: file,
            data: null,
        },
    };

    cmd.content = getContentCreateImgPgw(cmd.info);

    return cmd;
}

export function getImgPgwDeleteToBulkCmd(fw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_IMG_PGW,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            fw_id: fw.firm_id,
            fw_name: fw.firm_name,
            data: null,
        },
    };

    cmd.content = getContentDeleteImgPgw(cmd.info);

    return cmd;
}

export function getImgPgwModifyToBulkCmd(fw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_IMG_PGW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            fw_id: fw.firm_id,
            fw_name: fw.firm_name,
            data: fw,
        },
    };

    cmd.content = getContentModifyImgPgw(cmd.info);

    return cmd;
}

export function getImgPgwWriteToBulkCmd(fw, dvc) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_IMG_PGW,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_WRITE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            fw_id: fw.firm_id,
            fw_name: fw.firm_name,
            dvc_id: dvc.dvc_id,
            dvc_name: dvc.dvc_nm,
            data: null,
        },
    };

    cmd.content = getContentWriteImgPgw(cmd.info);

    return cmd;
}

// content
export function getContentCreateImgPgw(info) {
    let content =
        'jsonData: {' +
        'firm_name: ' +
        String(info.fw.firm_name) +
        ', firm_tp: ' +
        String(info.fw.firm_tp) +
        ', firm_ver: ' +
        String(info.fw.firm_ver) +
        ', firm_size: ' +
        String(info.fw.firm_size) +
        ', is_default: ' +
        String(info.fw.is_default) +
        ', file_name: ' +
        String(info.fw.file_name) +
        ', firm_comment: ' +
        String(info.fw.firm_comment) +
        '}, ' +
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

export function getContentDeleteImgPgw(info) {
    let content = String(info.fw_name) + '(' + String(info.fw_id) + ')';
    return content;
}

export function getContentModifyImgPgw(info) {
    let content =
        '펌웨어: ' +
        String(info.fw_name) +
        '(' +
        String(info.fw_id) +
        '). ' +
        'firm_id: ' +
        String(info.data.firm_id) +
        ', firm_name: ' +
        String(info.data.firm_name) +
        ', firm_ver: ' +
        String(info.data.firm_ver) +
        ', firm_size: ' +
        String(info.data.firm_size) +
        ', firm_tp: ' +
        String(info.data.firm_tp) +
        ', is_default: ' +
        String(info.data.is_default) +
        ', firm_comment: ' +
        String(info.data.firm_comment) +
        ', crt_dt: ' +
        String(info.data.crt_dt) +
        ', file_name: ' +
        String(info.data.file_name);

    return content;
}

export function getContentWriteImgPgw(info) {
    let content =
        '적용. 펌웨어: ' +
        String(info.fw_name) +
        '(' +
        String(info.fw_id) +
        '), ' +
        'PGW: ' +
        String(info.dvc_name) +
        '(' +
        String(info.dvc_id.replace('000000000000000000000000', '')) +
        ')';
    return content;
}
