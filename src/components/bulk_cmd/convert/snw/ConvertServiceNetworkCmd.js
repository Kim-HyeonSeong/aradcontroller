import * as CstDef from '../../../../commons/CstDef';

export function getSnwShowAllToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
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

export function getSnwShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      snw_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getSnwShowDefToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_DEF,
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

export function getSnwShowNewToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_NEW,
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

export function getSnwCreateToBulkCmd(snw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snw_id: snw.id,
            snw_name: snw.name,
            data: snw,
        },
    };

    cmd.content = getContentCreateSnw(cmd.info);

    return cmd;
}

export function getSnwDeleteToBulkCmd(snw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snw_id: snw.id,
            snw_name: snw.name,
            data: null,
        },
    };

    cmd.content = getContentDeleteSnw(cmd.info);

    return cmd;
}

export function getSnwDeleteToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snw_id: info.snw_id,
            snw_name: info.snw_name,
            data: null,
        },
    };

    cmd.content = getContentDeleteSnw(cmd.info);

    return cmd;
}

export function getSnwModifyToBulkCmd(snw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snw_id: snw.id,
            snw_name: snw.name,
            data: snw,
        },
    };

    cmd.content = getContentModifySnw(cmd.info);

    return cmd;
}

export function getSnwCopyToBulkCmd(snw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_COPY,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snw_id: snw.id,
            snw_name: snw.name,
            data: null,
        },
    };

    cmd.content = getContentCopySnw(cmd.info);

    return cmd;
}

export function getSnwEnableToBulkCmd(flag, snw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_ENABLE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            flag: flag,
            snw_id: snw.id,
            snw_name: snw.name,
            data: {
                id_list: [],
            },
        },
    };

    cmd.info.data.id_list.push(String(snw.id));
    cmd.content = getContentEnableSnw(cmd.info);

    return cmd;
}

export function getSnwEnableToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNW,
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

    cmd.content = getContentEnableSnw(cmd.info);

    return cmd;
}

export function getSnwDownloadBulkTemplateToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNW,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_TEMPLATE_BULK,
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


// content
export function getContentCreateSnw(info) {
    let content =
        'id: ' +
        String(info.data.id) +
        ', name: ' +
        String(info.data.name) +
        ', type: ' +
        String(info.data.type) +
        ', value: ' +
        String(info.data.value) +
        ', idf: ' +
        String(info.data.idf) +
        ', desc: ' +
        String(info.data.desc);
    return content;
}

export function getContentDeleteSnw(info) {
    let content = String(info.snw_name) + '(' + String(info.snw_id) + ')';
    return content;
}

export function getContentModifySnw(info) {
    let content =
        'id: ' +
        String(info.data.id) +
        ', name: ' +
        String(info.data.name) +
        ', type: ' +
        String(info.data.type) +
        ', value: ' +
        String(info.data.value) +
        ', idf: ' +
        String(info.data.idf) +
        ', desc: ' +
        String(info.data.desc);
    return content;
}

export function getContentCopySnw(info) {
    let content =
        '복사. ' + String(info.snw_name) + '(' + String(info.snw_id) + '). ';
    return content;
}

export function getContentEnableSnw(info) {
    let content = '';
    if (info.flag) {
        content = '활성. ';
    } else {
        content = '비활성. ';
    }
    content += 'id_list: ';
    for (let id of info.data.id_list) {
        content += String(id) + ' ';
    }

    return content;
}
