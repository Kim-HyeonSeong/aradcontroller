import * as CstDef from '../../../../commons/CstDef';

export function getVnShowAllToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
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

export function getVnShowToBulkCmd(id) {
    let cmd = {
      seq_id: 0,
      category: CstDef.BULK_CATEGORY_VN,
      content: '',
      method: CstDef.BULK_METHOD_GET,
      action: CstDef.NEW_BULK_ACTION_ONE,
      fail: CstDef.BULK_FAIL_STOP,
      rollback: CstDef.BULK_ROLLBACK_SKIP,
      result: CstDef.BULK_PROC_DEFAULT,
      msg: '',
      info: {
        vn_id: id,
        data: null,
      },
    };
  
    return cmd;
}

export function getVnShowDefToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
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

export function getVnShowNewToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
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

export function getVnExistIdToBulkCmd(id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_EXIST_ID,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vn_id: id,
            data: null,
        },
    };

    cmd.content = getContentExistId(cmd.info);

    return cmd;
}

export function getVnExportToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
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

export function getVnCreateToBulkCmd(vn) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vn_id: vn.vr.id,
            vn_name: vn.vr.name,
            data: vn,
        },
    };

    cmd.content = getContentCreateVn(cmd.info);

  return cmd;
}

export function getVnDeleteToBulkCmd(vn) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_CONTINUE,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vn_id: vn.id,
            vn_name: vn.name,
            data: null,
        },
    };

    cmd.content = getContentDeleteVn(cmd.info);

    return cmd;
}

export function getVnDeleteToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vn_id: info.vn_id,
            vn_name: info.vn_name,
            data: null,
        },
    };

    cmd.content = getContentDeleteVn(cmd.info);

    return cmd;
}

export function getVnModifyToBulkCmd(vn) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vn_id: vn.vr.id,
            vn_name: vn.vr.name,
            data: vn,
        },
    };

    cmd.content = getContentModifyVn(cmd.info);

    return cmd;
}

export function getVnCopyToBulkCmd(vn, data) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_COPY,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vn_id: vn.id,
            vn_name: data.name,
            data: data,
        },
    };

    cmd.content = getContentCopyVn(cmd.info);

    return cmd;
}

export function getVnEnableToBulkCmd(flag, vn) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_ENABLE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            flag: flag,
            vn_id: vn.id,
            vn_name: vn.name,
            data: {
                id_list: [],
            },
        },
    };

    cmd.info.data.id_list.push(String(vn.id));
    cmd.content = getContentVnEnable(cmd.info);

    return cmd;
}

export function getVnEnableToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_ENABLE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentVnEnable(cmd.info);

    return cmd;
}

export function getVnRouteToBulkCmd(type, vr_ids) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_ROUTE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            type: type,
            data: {
                vr_ids: vr_ids,
            },
        },
    };

    cmd.content = getContentVnRoute(cmd.info);

    return cmd;
}

export function getVnImportMultiVnToBulkCmd(file) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_VN,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_IMPORT,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      file: file,
      data: null,
    },
  };

  cmd.content = getContentImportVnMultiVn(cmd.info);

  return cmd;
}

export function getVnDeleteMultiVnToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_VN,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION_IMPORT,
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

export function getVnDownloadMultiVnTemplateToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_VN,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_TEMPLATE,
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

export function getVnDownloadBulkTemplateToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_VN,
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

export function getVnMapSnwgListToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_VN,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_SNWG,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vn_id: String(info.vn_id),
      vn_name: String(info.vn_name),
      data: {
        id_list: info.id_list,
      },
    },
  };

  cmd.content = getContentMapSnwgListToVn(cmd.info);

  return cmd;
}

export function getVnMapSnwgListToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_SNWG,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentMapSnwgListToVn(cmd.info);

    return cmd;
}

export function getVnUnmapSnwgListToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_VN,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_SNWG,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vn_id: String(info.vn_id),
      vn_name: String(info.vn_name),
      data: {
        id_list: info.id_list,
      },
    },
  };

  cmd.content = getContentUnmapSnwgListToVn(cmd.info);

  return cmd;
}

export function getVnUnmapSnwgListToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VN,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_SNWG,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentUnmapSnwgListToVn(cmd.info);

    return cmd;
}

// content
export function getContentExistId(info) {
    let content = '';
    content = '중복 확인. ';
    content += 'vn_id: ' + String(info.vn_id);
    return content;
}

// content
export function getContentCreateVn(info) {
    let content =
        String(info.vn_name) +
        '(' +
        String(info.vn_id) +
        '). ' +
        'vr: {' +
        'id: ' +
        String(info.data.vr.id) +
        ', name: ' +
        String(info.data.vr.name) +
        ', vr_type: ' +
        String(info.data.vr.vr_type) +
        '}, ' +
        'tunnel_end: {' +
        'tunnel_end_ip: ' +
        String(info.data.tunnel_end.tunnel_end_ip) +
        ', tunnel_end_port: ' +
        String(info.data.tunnel_end.tunnel_end_port) +
        '}, ' +
        'gtw: {' +
        'id: ' +
        String(info.data.gtw.id) +
        ', name: ' +
        String(info.data.gtw.name) +
        '}, ' +
        'nat: ' +
        String(info.data.nat) +
        ', nat_tunnel_end_list: [';
    for (let nat of info.data.nat_tunnel_end_list) {
        content +=
        '{priority: ' +
        String(nat.priority) +
        ', tunnel_end_ip: ' +
        String(nat.tunnel_end_ip) +
        ', tunnel_end_port: ' +
        String(nat.tunnel_end_port) +
        '},';
    }
    content += ']';
    content += ', snwg_list: [';
    for (let snwg of info.data.snwg_list) {
        content +=
        '{id: ' + String(snwg.id) + ', name: ' + String(snwg.name) + '},';
    }
    content += ']';
    return content;
}

export function getContentDeleteVn(info) {
    let content = String(info.vn_name) + '(' + String(info.vn_id) + ')';
    return content;
}

export function getContentModifyVn(info) {
    let content =
        String(info.vn_name) +
        '(' +
        String(info.vn_id) +
        '). ' +
        'vr: {' +
        'id: ' +
        String(info.data.vr.id) +
        ', name: ' +
        String(info.data.vr.name) +
        ', vr_type: ' +
        String(info.data.vr.vr_type) +
        '}, ' +
        'tunnel_end: {' +
        'tunnel_end_ip: ' +
        String(info.data.tunnel_end.tunnel_end_ip) +
        ', tunnel_end_port: ' +
        String(info.data.tunnel_end.tunnel_end_port) +
        '}, ' +
        'nat: ' +
        String(info.data.nat) +
        ', nat_tunnel_end_list: [';
    for (let nat of info.data.nat_tunnel_end_list) {
        content +=
        '{priority: ' +
        String(nat.priority) +
        ', tunnel_end_ip: ' +
        String(nat.tunnel_end_ip) +
        ', tunnel_end_port: ' +
        String(nat.tunnel_end_port) +
        '},';
    }
    content += ']';
    content += ', snwg_list: [';
    for (let snwg of info.data.snwg_list) {
        content +=
        '{id: ' + String(snwg.id) + ', name: ' + String(snwg.name) + '},';
    }
    content += ']';
    return content;
}

export function getContentCopyVn(info) {
    let content =
        '복사. ' + String(info.data.name) + '(' + String(info.vn_id) + '). ';
    content +=
        'id: ' +
        String(info.data.id) +
        ', tunnel_end: {' +
        'tunnel_end_ip: ' +
        String(info.data.tunnel_end.tunnel_end_ip) +
        ', tunnel_end_port: ' +
        String(info.data.tunnel_end.tunnel_end_port) +
        '}';
    return content;
}

export function getContentVnEnable(info) {
    let content = '';
    if (info.flag) {
        content = '활성 ';
    } else {
        content = '비활성 ';
    }
    content +=
        String(info.vn_name) + '(' + String(info.vn_id) + '). ' + 'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentVnRoute(info) {
  let content = '';
  if (info.type == CstDef.VN_TYPE_GLOBAL) {
    content = CstDef.VN_TYPE_GLOBAL_STR;
  } else if (info.type == CstDef.VN_TYPE_INTER) {
    content = CstDef.VN_TYPE_INTER_STR;
  } else {
    content = CstDef.VN_TYPE_DEFAULT_STR;
  }
  content += '. ';
  content += 'vr_ids: [';
  for (let id of info.data.vr_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentImportVnMultiVn(info) {
  let content =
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

export function getContentMapSnwgListToVn(info) {
  let content =
    'MAP SNWG(s) to ' +
    String(info.vn_name) +
    '(' +
    String(info.vn_id) +
    '). ' +
    'id_list: [';
  for (let id of info.data.id_list) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentUnmapSnwgListToVn(info) {
    let content = 'UNMAP ';
  content += 'id_list: [';
  for (let id of info.data.id_list) {
    content += String(id) + ', ';
  }
  content += '] ';
  content +=
    'from ' + String(info.vn_name) + '(' + String(info.vn_id) + '). ';
  return content;
}