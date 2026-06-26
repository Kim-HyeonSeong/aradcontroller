import * as CstDef from '../../../../commons/CstDef';

export function getSnwgShowAllToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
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

export function getSnwgShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      snwg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getSnwgShowDefToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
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

export function getSnwgShowNewToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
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

export function getSnwgCreateToBulkCmd(snwg) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snwg_id: snwg.svc_ntwk_group.id,
            snwg_name: snwg.svc_ntwk_group.name,
            data: snwg,
        },
    };

    cmd.content = getContentCreateSnwg(cmd.info);

    return cmd;
}

export function getSnwgDeleteToBulkCmd(snwg) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snwg_id: snwg.id,
            snwg_name: snwg.name,
            data: null,
        },
    };

    cmd.content = getContentDeleteSnwg(cmd.info);

    return cmd;
}

export function getSnwgDeleteToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snwg_id: info.snwg_id,
            snwg_name: info.snwg_name,
            data: null,
        },
    };

    cmd.content = getContentDeleteSnwg(cmd.info);

    return cmd;
}

export function getSnwgModifyToBulkCmd(snwg) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snwg_id: snwg.svc_ntwk_group.id,
            snwg_name: snwg.svc_ntwk_group.name,
            data: snwg,
        },
    };

    cmd.content = getContentModifySnwg(cmd.info);

    return cmd;
}

export function getSnwgRenameToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_RENAME,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      snwg_id: String(info.snwg_id),
      snwg_name: String(info.snwg_name),
      data: null,
    },
  };

  cmd.content = getContentRenameSnwg(cmd.info);

  return cmd;
}

export function getSnwgCopyToBulkCmd(snwg) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_COPY,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snwg_id: snwg.snwg_id,
            snwg_name: snwg.snwg_name,
            data: null,
        },
    };

    cmd.content = getContentCopySnwg(cmd.info);

    return cmd;
}

export function getSnwgEnableToBulkCmd(flag, snwg) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_ENABLE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            flag: flag,
            snwg_id: snwg.id,
            snwg_name: snwg.name,
            data: {
                id_list: [],
            },
        },
    };

    cmd.info.data.id_list.push(String(snwg.id));
    cmd.content = getContentEnableSnwg(cmd.info);

    return cmd;
}

export function getSnwgEnableToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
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

    cmd.content = getContentEnableSnwg(cmd.info);

    return cmd;
}

export function getSnwgMapSnwToBulkCmd(snwg_name, snwg_id, snw_name, snw_id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '서비스 네트워크 ID 업데이트 대기중',
        info: {
            snwg_id: String(snwg_id),
            snwg_name: String(snwg_name),
            snw_id: String(snw_id),
            snw_name: String(snw_name),
            data: {
                id_list: [],
            },
        },
    };

    cmd.content = getContentMapSnwToSnwg(cmd.info);

    return cmd;
}

export function getSnwgMapSnwToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentMapSnwToSnwg(cmd.info);

    return cmd;
}

export function getSnwgMapSnwListToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
        snwg_id: String(info.snwg_id),
        snwg_name: String(info.snwg_name),
        data: {
            id_list: info.id_list,
        },
        },
    };

    cmd.content = getContentMapSnwListToSnwg(cmd.info);

    return cmd;
}

export function getSnwgUnmapSnwToBulkCmd(snwg_name, snwg_id, snw_name, snw_id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            snwg_id: String(snwg_id),
            snwg_name: String(snwg_name),
            snw_id: String(snw_id),
            snw_name: String(snw_name),
            data: {
                id_list: [],
            },
        },
    };

    cmd.info.data.id_list.push(String(snw_id));
    cmd.content = getContentUnmapSnwFromSnwg(cmd.info);

    return cmd;
}

export function getSnwgUnmapSnwToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SNWG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentUnmapSnwFromSnwg(cmd.info);

    return cmd;
}

export function getSnwgUnmapAllSnwToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_ALL_SNW,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
        data: {
            id_list: info.id_list || [],
        },
    },
  };

  cmd.content = getContentUnmapAllSnwFromSnwg(cmd.info);

  return cmd;
}

export function getSnwgShowMapVnToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAP_VN,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      snwg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getSnwgShowUnmapVnToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_UNMAP_VN,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      snwg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getSnwgMapVnListToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_VN,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      snwg_id: String(info.snwg_id),
      snwg_name: String(info.snwg_name),
      data: {
        vr_ids: info.id_list,
      },
    },
  };

  cmd.content = getContentMapVnListToSnwg(cmd.info);

  return cmd;
}

export function getSnwgUnmapVnListToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_VN,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      snwg_id: String(info.snwg_id),
      snwg_name: String(info.snwg_name),
      data: {
        vr_ids: info.vr_ids,
      },
    },
  };

  cmd.content = getContentUnmapVnListFromSnwg(cmd.info);

  return cmd;
}

export function getSnwgUnmapAllVnToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SNWG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_ALL_VN,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
        data: {
            id_list: info.id_list || [],
        },
    },
  };

  cmd.content = getContentUnmapAllVnFromSnwg(cmd.info);

  return cmd;
}

// content
export function getContentCreateSnwg(info) {
    let content =
        'svc_ntwk_group: {' +
        'id: ' +
        String(info.data.svc_ntwk_group.id) +
        ', name: ' +
        String(info.data.svc_ntwk_group.name) +
        ', desc: ' +
        String(info.data.svc_ntwk_group.desc) +
        '}, ';
    content += 'snw_list: [';
    for (let snw of info.data.snw_list) {
        content += '{id: ' + String(snw.id) + ', name: ' + String(snw.name) + '},';
    }
    content += '] ';
    return content;
}

export function getContentDeleteSnwg(info) {
    let content = String(info.snwg_name) + '(' + String(info.snwg_id) + ')';
    return content;
}

export function getContentModifySnwg(info) {
    let content =
        'svc_ntwk_group: {' +
        'id: ' +
        String(info.data.svc_ntwk_group.id) +
        ', name: ' +
        String(info.data.svc_ntwk_group.name) +
        ', desc: ' +
        String(info.data.svc_ntwk_group.desc) +
        '}, ';
    content += 'snw_list: [';
    for (let snw of info.data.snw_list) {
        content += '{id: ' + String(snw.id) + ', name: ' + String(snw.name) + '},';
    }
    content += '] ';
    return content;
}

export function getContentRenameSnwg(info) {
  let content = '이름 수정. ';
  content += 'name: ' + String(info.snwg_name);
  return content;
}

export function getContentCopySnwg(info) {
    let content =
        '복사 ' + String(info.snwg_name) + '(' + String(info.snwg_id) + '). ';
    return content;
}

export function getContentEnableSnwg(info) {
    let content = '';
    if (info.flag) {
        content = '활성 ';
    } else {
        content = '비활성 ';
    }
    content +=
        String(info.snwg_name) + '(' + String(info.snwg_id) + '). ' + 'id_list: ';
    for (let id of info.data.id_list) {
        content += String(id) + ' ';
    }
    return content;
}

export function getContentMapSnwToSnwg(info) {
    let content =
        'MAP ' +
        String(info.snw_name) +
        '(' +
        String(info.snw_id) +
        ') ' +
        'to ' +
        String(info.snwg_name) +
        '(' +
        String(info.snwg_id) +
        '). ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentMapSnwListToSnwg(info) {
    let content =
        'MAP SNW(s) to ' +
        String(info.snwg_name) +
        '(' +
        String(info.snwg_id) +
        '). ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentUnmapSnwFromSnwg(info) {
    let content =
        'UNMAP ' +
        String(info.snw_name) +
        '(' +
        String(info.snw_id) +
        ') ' +
        'from ' +
        String(info.snwg_name) +
        '(' +
        String(info.snwg_id) +
        '). ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentUnmapAllSnwFromSnwg(info) {
        let content =
        'UNMAP All SNW. ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentMapVnListToSnwg(info) {
  let content =
    'MAP VN(s) to ' +
    String(info.snwg_name) +
    '(' +
    String(info.snwg_id) +
    '). ' +
    'vr_ids: [';
  for (let id of info.data.vr_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentUnmapVnListFromSnwg(info) {
  let content = 'UNMAP ';
  content += 'vr_ids: [';
  for (let id of info.data.vr_ids) {
    content += String(id) + ', ';
  }
  content += '] ';
  content +=
    'from ' + String(info.snwg_name) + '(' + String(info.snwg_id) + '). ';
  return content;
}

export function getContentUnmapAllVnFromSnwg(info) {
        let content =
        'UNMAP All VN. ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}
