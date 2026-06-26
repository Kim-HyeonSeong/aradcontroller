import * as CstDef from '../../../../commons/CstDef';

export function getSgwShowAllToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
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

export function getSgwShowDefToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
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

export function getSgwShowMapVnToBulkCmd(id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            sgw_id: id,
            data: null,
        },
    };
  
    return cmd;
}
  
export function getSgwShowUnmapVnToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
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
  
export function getSgwExportToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_EXPORT,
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
  
export function getSgwShowNewToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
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
  
export function getSgwExistIdToBulkCmd(id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_EXIST_ID,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            sgw_id: id,
            data: null,
        },
    };
  
    return cmd;
}
  
export function getSgwExistDvcIdToBulkCmd(id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_EXIST_DVC,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            dvc_id: id,
            data: null,
        },
    };
  
    return cmd;
}

export function getSgwCreateToBulkCmd(sgw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            data: {
                gtw: sgw.gtw,
                vr_list: sgw.vr_list,
            },
        },
    };

    cmd.content = getContentSgwCreate(cmd.info);

    return cmd;
}

export function getSgwDeleteToBulkCmd(sgw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            sgw_id: sgw.sgw_id,
            sgw_name: sgw.sgw_nm,
            data: null,
        },
    };

    cmd.content = getContentSgwDelete(cmd.info);

    return cmd;
}

export function getSgwModifyToBulkCmd(sgw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            sgw_id: sgw.gtw.gtw_id,
            sgw_name: sgw.gtw.gtw_nm,
            data: {
                gtw: sgw.gtw,
                vr_list: sgw.vr_list,
            },
        },
    };

    cmd.content = getContentSgwModify(cmd.info);

    return cmd;
}

export function getSgwCopyToBulkCmd(sgw, data) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_COPY,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            sgw_id: sgw.sgw_id,
            sgw_name: sgw.sgw_nm,
            data: data,
        },
    };
  
    cmd.content = getContentSgwCopy(cmd.info);
  
    return cmd;
}

export function getSgwEnableToBulkCmd(flag, sgw) {
    let cmd = {
      seq_id: 0,
      category: CstDef.BULK_CATEGORY_SGW,
      content: '',
      method: CstDef.BULK_METHOD_PUT,
      action: CstDef.NEW_BULK_ACTION_ENABLE,
      fail: CstDef.BULK_FAIL_STOP,
      rollback: CstDef.BULK_ROLLBACK_ADD,
      result: CstDef.BULK_PROC_DEFAULT,
      msg: '',
      info: {
        flag: flag,
        sgw_id: sgw.sgw_id,
        sgw_name: sgw.sgw_nm,
        data: {
          id_list: [],
        },
      },
    };

    cmd.info.data.id_list.push(String(sgw.sgw_id));
    cmd.content = getContentSgwEnable(cmd.info);

    return cmd;
}

export function getSgwEnableToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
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

    cmd.content = getContentSgwEnable(cmd.info);

    return cmd;
}

export function getSgwLoginToBulkCmd(flag, sgw) {
    let cmd = {
      seq_id: 0,
      category: CstDef.BULK_CATEGORY_SGW,
      content: '',
      method: CstDef.BULK_METHOD_PUT,
      action: CstDef.NEW_BULK_ACTION_LOGIN,
      fail: CstDef.BULK_FAIL_STOP,
      rollback: CstDef.BULK_ROLLBACK_ADD,
      result: CstDef.BULK_PROC_DEFAULT,
      msg: '',
      info: {
        flag: flag,
        sgw_id: sgw.sgw_id,
        sgw_name: sgw.sgw_nm,
        data: {
          id_list: [],
        },
      },
    };
  
    cmd.info.data.id_list.push(String(sgw.sgw_id));
    cmd.content = getContentSgwLogin(cmd.info);
  
    return cmd;
}

export function getSgwLoginToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_LOGIN,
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

    cmd.content = getContentSgwLogin(cmd.info);

    return cmd;
}

export function getSgwMapVnToBulkCmd(sgw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            sgw_id: sgw.sgw_id,
            sgw_name: sgw.sgw_name,
            vn_id: sgw.vn_id,
            vn_name: sgw.vn_name,
            data: {
                gtw_id: sgw.sgw_id,
                vr_id: sgw.vn_id,
            },
        },
    };

    cmd.content = getContentSgwMapVn(cmd.info);

    return cmd;
}

export function getSgwMapVnToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentSgwMapVn(cmd.info);

    return cmd;
}

export function getSgwUnmapVnToBulkCmd(sgw) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            sgw_id: sgw.sgw_id,
            sgw_name: sgw.sgw_name,
            vn_id: sgw.vn_id,
            vn_name: sgw.vn_name,
            data: {
                gtw_id: sgw.sgw_id,
                vr_id: sgw.vn_id,
            },
        },
    };

    cmd.content = getContentSgwUnmapVn(cmd.info);

    return cmd;
}

export function getSgwUnmapVnToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SGW,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentSgwUnmapVn(cmd.info);

    return cmd;
}

export function getSgwLookupRegToBulkCmd(data) {
    let cmd = {
      seq_id: 0,
      category: CstDef.BULK_CATEGORY_SGW,
      content: '',
      method: CstDef.BULK_METHOD_POST,
      action: CstDef.NEW_BULK_ACTION_LOOKUP_REG,
      fail: CstDef.BULK_FAIL_STOP,
      rollback: CstDef.BULK_ROLLBACK_SKIP,
      result: CstDef.BULK_PROC_DEFAULT,
      msg: '',
      info: {
        data: data,
      },
    };
  
    cmd.content = getContentSgwLookupReg(cmd.info);
  
    return cmd;
}

// content
export function getContentSgwCreate(info) {
    let content =
        'gtw: {' +
        'gtw_nm: ' +
        String(info.data.gtw.gtw_nm) +
        ', gtw_tp: ' +
        String(info.data.gtw.dvc_tp) +
        ', gtw_id: ' +
        String(info.data.gtw.gtw_id) +
        ', device_id: ' +
        String(info.data.gtw.device_id) +
        ', gateway_ip: ' +
        String(info.data.gtw.gateway_ip) +
        ', digest: ' +
        String(info.data.gtw.digest) +
        '}, ' +
        'vr_list: [';
    for (let vr of info.data.vr_list) {
        content += '{id: ' + String(vr.id) + ', name: ' + String(vr.name) + '},';
    }
    content += ']';
    return content;
}

export function getContentSgwDelete(info) {
    let content = String(info.sgw_name) + '(' + String(info.sgw_id) + ')';
    return content;
}

export function getContentSgwModify(info) {
    let content =
        String(info.sgw_name) +
        '(' +
        String(info.sgw_id) +
        '). ' +
        'gtw: {' +
        'gtw_nm: ' +
        String(info.data.gtw.gtw_nm) +
        ', gtw_tp: ' +
        String(info.data.gtw.dvc_tp) +
        ', gtw_id: ' +
        String(info.data.gtw.gtw_id) +
        ', device_id: ' +
        String(info.data.gtw.device_id) +
        ', gateway_ip: ' +
        String(info.data.gtw.gateway_ip) +
        ', digest: ' +
        String(info.data.gtw.digest) +
        '}, ' +
        'vr_list: [';
    for (let vr of info.data.vr_list) {
        content += '{id: ' + String(vr.id) + ', name: ' + String(vr.name) + '},';
    }
    content += ']';
    return content;
}

export function getContentSgwCopy(info) {
    let content =
    '복사.' +
        String(info.sgw_name) +
        ', name: ' +
        String(info.data.name) +
        ', id: ' +
        String(info.data.id)
    return content;
}

export function getContentSgwEnable(info) {
    let content = '';
    if (info.flag) {
      content = '활성. ';
    } else {
      content = '비활성. ';
    }
    content +=
      String(info.sgw_name) + '(' + String(info.sgw_id) + '). ' + 'id_list: [';
    for (let id of info.data.id_list) {
      content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentSgwLogin(info) {
    let content = '';
    if (info.flag) {
      content = '로그인. ';
    } else {
      content = '로그아웃. ';
    }
    content +=
      String(info.sgw_name) + '(' + String(info.sgw_id) + '). ' + 'id_list: [';
    for (let id of info.data.id_list) {
      content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentSgwMapVn(info) {
    let content =
        'MAP ' +
        String(info.vn_name) +
        '(' +
        String(info.vn_id) +
        ') ' +
        'to ' +
        String(info.sgw_name) +
        '(' +
        String(info.sgw_id) +
        '). ' +
        'gtw_id: ' +
        String(info.data.gtw_id) +
        ', vr_id: ' +
        String(info.data.vr_id);
    return content;
}

export function getContentSgwUnmapVn(info) {
    let content =
        'UNMAP ' +
        String(info.vn_name) +
        '(' +
        String(info.vn_id) +
        ') ' +
        'from ' +
        String(info.sgw_name) +
        '(' +
        String(info.sgw_id) +
        '). ' +
        'gtw_id: ' +
        String(info.data.gtw_id) +
        ', vr_id: ' +
        String(info.data.vr_id);
    return content;
}

export function getContentSgwLookupReg(info) {
    let content =
      'gtw: {' +
      'gtw_nm: ' +
      String(info.data.gtw.gtw_nm) +
      ', gtw_id: ' +
      String(info.data.gtw.gtw_id) +
      ', device_id: ' +
      String(info.data.gtw.device_id) +
      ', gateway_ip: ' +
      String(info.data.gtw.gateway_ip) +
      ', digest: ' +
      String(info.data.gtw.digest) +
      '}, ' +
      'vr_list: [';
    for (let vr of info.data.vr_list) {
      content += '{id: ' + String(vr.id) + ', name: ' + String(vr.name) + '},';
    }
    content += ']';
    return content;
  }
