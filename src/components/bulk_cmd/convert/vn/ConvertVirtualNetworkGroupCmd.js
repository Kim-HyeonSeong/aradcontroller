import * as CstDef from '../../../../commons/CstDef';

export function getVngShowAllToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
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

export function getVngShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_VNG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vng_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getVngShowDefToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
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

export function getVngShowMapVnToBulkCmd(id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: id,
            data: null,
        },
    };

    return cmd;
}

export function getVngShowUnmapVnToBulkCmd(id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: id,
            data: null,
        },
    };

    return cmd;
}

export function getVngShowMapDvcToBulkCmd(id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_MAP_DVC,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: id,
            data: null,
        },
    };

    return cmd;
}

export function getVngShowUnmapDvcToBulkCmd(id) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_UNMAP_DVC,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: id,
            data: null,
        },
    };

    return cmd;
}

export function getVngCreateToBulkCmd(vng) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: vng.id,
            vng_name: vng.label,
            data: {
                id: vng.id,
                label: vng.label,
                parent_id: vng.parent_id,
            },
        },
    };

    cmd.content = getContentCreateVng(cmd.info);

    return cmd;
}

export function getVngDeleteToBulkCmd(vng) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: vng.id,
            vng_name: vng.label,
            data: null,
        },
    };

    cmd.content = getContentDeleteVng(cmd.info);

    return cmd;
}

export function getVngDeleteToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: info.vng_id,
            vng_name: info.vng_name,
            data: null,
        },
    };

    cmd.content = getContentDeleteVng(cmd.info);

    return cmd;
}

export function getVngModifyToBulkCmd(vng) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: vng.id,
            vng_name: vng.label,
            data: {
                id: vng.id,
                label: vng.label,
                parent_id: vng.parent_id,
                prefix_label: vng.prefix_label,
                sort: vng.sort,
                children: [],
            },
        },
  };

  cmd.content = getContentModifyVng(cmd.info);

  return cmd;
}

export function getVngCopyToBulkCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_COPY,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: info.vng_id,
            vng_name: info.vng_name,
            data: info.data
        },
    };

    cmd.content = getContentCopyVng(cmd.info);

    return cmd;
}

export function getVngEnableToBulkCmd(flag, vng) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_ENABLE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            flag: flag,
            vng_id: vng.id,
            vng_name: vng.label,
            data: {
                id_list: [],
            },
        },
    };

    cmd.info.data.id_list.push(String(vng.id));
    cmd.content = getContentEnableVng(cmd.info);

    return cmd;
}

export function getVngEnableToBulkRbCmd(flag, info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_ENABLE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    if (flag) {
        info.flag = false;
    } else {
        info.flag = true;
    }

    cmd.content = getContentEnableVng(cmd.info);

    return cmd;
}

export function getVngMapVnToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: Number(info.vng_id),
            vng_name: String(info.vng_name),
            vn_id: Number(info.vn_id),
            vn_name: String(info.vn_name),
            data: {
                vr_ids: [],
            },
        },
    };

    cmd.info.data.vr_ids.push(String(info.vn_id));
    cmd.content = getContentMapVnToVng(cmd.info);

    return cmd;
}

export function getVngMapVnListToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: Number(info.vng_id),
            vng_name: String(info.vng_name),
            data: {
                vr_ids: info.vr_ids || [],
            },
        },
    };

    cmd.content = getContentMapVnListToVng(cmd.info);

    return cmd;
}

export function getVngMapVnToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentMapVnToVng(cmd.info);

    return cmd;
}

export function getVngUnmapVnToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: Number(info.vng_id),
            vng_name: String(info.vng_name),
            data: {
                vr_ids: info.vr_ids || [],
            },
        },
    };

    cmd.content = getContentUnmapVnFromVng(cmd.info);

    return cmd;
}

export function getVngUnmapVnToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentUnmapVnFromVng(cmd.info);

    return cmd;
}

export function getVngUnmapAllVnToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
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

    cmd.content = getContentUnmapAllVnFromVng(cmd.info);

    return cmd;
}

export function getVngMapDvcToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_DVC,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: Number(info.vng_id),
            vng_name: String(info.vng_name),
            data: {
                dvc_ids: info.dvc_ids || [],
            },
        },
    };

    cmd.content = getContentMapDvcToVng(cmd.info);

    return cmd;
}

export function getVngMapDvcToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MAP_DVC,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentMapDvcToVng(cmd.info);

    return cmd;
}

export function getVngUnmapDvcToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_DVC,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: Number(info.vng_id),
            vng_name: String(info.vng_name),
            data: {
                dvc_ids: info.dvc_ids || [],
            },
        },
    };

    cmd.content = getContentUnmapDvcFromVng(cmd.info);

    return cmd;
}

export function getVngUnmapDvcToBulkRbCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_DVC,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: info,
    };

    cmd.content = getContentUnmapDvcFromVng(cmd.info);

    return cmd;
}

export function getVngUnmapAllDvcToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ALL_DVC,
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

    cmd.content = getContentUnmapAllDvcFromVng(cmd.info);

    return cmd;
}

export function getVngMoveToBulkCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_VNG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MOVE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            vng_id: info.vng_id,
            vng_name: info.vng_name,
            target_vng_id: info.target_vng_id,
            target_vng_name: info.target_vng_name,
            data: null
        },
    };

    cmd.content = getContentMoveVng(cmd.info);

    return cmd;
}

// content
export function getContentCreateVng(info) {
    let content =
        'label: ' +
        String(info.data.label) +
        ', id: ' +
        String(info.data.id) +
        ', parent_id: ' +
        String(info.data.parent_id);
    return content;
}

export function getContentDeleteVng(info) {
    let content = String(info.vng_name) + '(' + String(info.vng_id) + ')';
    return content;
}

export function getContentModifyVng(info) {
    let content =
        'label: ' +
        String(info.data.label) +
        ', id: ' +
        String(info.data.id) +
        ', parent_id: ' +
        String(info.data.parent_id) +
        ', prefix_label: ' +
        String(info.data.prefix_label) +
        ', sort: ' +
        String(info.data.sort);
    return content;
}

export function getContentCopyVng(info) {
    let content =
    '복사.' +
        String(info.vng_name) +
        ', label: ' +
        String(info.data.label) +
        ', id: ' +
        String(info.data.id) +
        ', parent_id: ' +
        String(info.data.parent_id)
    return content;
}

export function getContentEnableVng(info) {
    let content = '';
    if (info.flag) {
        content = '활성 ';
    } else {
        content = '비활성 ';
    }
    content +=
        String(info.vng_name) + '(' + String(info.vng_id) + '). ' + 'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentMapVnToVng(info) {
  let content =
    'MAP ' +
    String(info.vn_name) +
    '(' +
    String(info.vn_id) +
    ') ' +
    'to ' +
    String(info.vng_name) +
    '(' +
    String(info.vng_id) +
    '). ' +
    'vr_ids: [';
  for (let id of info.data.vr_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentMapVnListToVng(info) {
  let content =
    'MAP ' +
    'VN(s) ' +
    'to ' +
    String(info.vng_name) +
    '(' +
    String(info.vng_id) +
    '). ' +
    'vr_ids: [';
  for (let id of info.data.vr_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentUnmapVnFromVng(info) {
    let content =
        'UNMAP VN(s) from ' +
        String(info.vng_name) +
        '(' +
        String(info.vng_id) +
        '). ' +
        'vr_ids: [';
    for (let id of info.data.vr_ids) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentUnmapAllVnFromVng(info) {
    let content =
        'UNMAP All VN. ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentMapDvcToVng(info) {
    let content =
        'MAP PGW(s) ' +
        'to ' +
        String(info.vng_name) +
        '(' +
        String(info.vng_id) +
        '). ' +
        'dvc_ids: [';
    for (let id of info.data.dvc_ids) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentUnmapDvcFromVng(info) {
    let content =
        'UNMAP PGW(s) from ' +
        String(info.vng_name) +
        '(' +
        String(info.vng_id) +
        '). ' +
        'dvc_ids: [';
    for (let id of info.data.dvc_ids) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentUnmapAllDvcFromVng(info) {
    let content =
        'UNMAP All PGW. ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentMoveVng(info) {
    let content =
    'Move  ' +
        String(info.vng_name) +
        '(' + String(info.vng_id) +
        ')' +
        ' under ' +
        String(info.target_vng_name) +
        '(' +
        String(info.target_vng_id) + 
        ')';
    return content;
}
