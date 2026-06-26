import * as CstDef from '../../../../commons/CstDef';

export function getPolgShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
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

export function getPolgShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getPolgShowDefToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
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

export function getPolgShowMapPolToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getPolgShowUnmapPolToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getPolgShowMapDvcToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getPolgShowUnmapDvcToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_UNMAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getPolgCreateToBulkCmd(polg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: polg.id,
      polg_name: polg.label,
      data: {
        id: polg.id,
        label: polg.label,
        parent_id: polg.parent_id,
      },
    },
  };

  cmd.content = getContentCreatePolg(cmd.info);

  return cmd;
}

export function getPolgDeleteToBulkCmd(polg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: polg.id,
      polg_name: polg.label,
      data: null,
    },
  };

  cmd.content = getContentDeletePolg(cmd.info);

  return cmd;
}

export function getPolgDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: info.polg_id,
      polg_name: info.polg_name,
      data: null,
    },
  };

  cmd.content = getContentDeletePolg(cmd.info);

  return cmd;
}

export function getPolgModifyToBulkCmd(polg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: polg.id,
      polg_name: polg.label,
      data: {
        id: polg.id,
        label: polg.label,
        parent_id: polg.parent_id,
        prefix_label: polg.prefix_label,
        sort: polg.sort,
      },
    },
  };

  cmd.content = getContentModifyPolg(cmd.info);

  return cmd;
}

export function getPolgCopyToBulkCmd(polg) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_POLG,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_COPY,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            polg_id: polg.polg_id,
            polg_name: polg.polg_name,
            data: polg.data,
        },
    };

    cmd.content = getContentCopyPolg(cmd.info);

    return cmd;
}

export function getPolgMoveToBulkCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_POLG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MOVE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            polg_id: info.polg_id,
            polg_name: info.polg_name,
            target_polg_id: info.target_polg_id,
            target_polg_name: info.target_polg_name,
            data: null
        },
    };

    cmd.content = getContentMovePolg(cmd.info);

    return cmd;
}

export function getPolgEnableToBulkCmd(flag, polg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      polg_id: polg.id,
      polg_name: polg.label,
      data: {
        id_list: [],
      },
    },
  };

  cmd.info.data.id_list.push(String(polg.id));
  cmd.content = getContentEnablePolg(cmd.info);

  return cmd;
}

export function getPolgEnableToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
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

  cmd.content = getContentEnablePolg(cmd.info);

  return cmd;
}

export function getPolgMapPolToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: Number(info.polg_id),
      polg_name: String(info.polg_name),
      pol_id: Number(info.pol_id),
      pol_name: String(info.pol_name),
      data: {
        policy_ids: [],
      },
    },
  };

  if (info.pol_id == 0) {
    cmd.msg = '정책 ID 업데이트 대기중';
  } else {
    cmd.info.data.policy_ids.push(String(info.pol_id));
  }

  cmd.content = getContentMapPolToPolg(cmd.info);

  return cmd;
}

export function getPolgMapPolToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '정책 ID 업데이트 대기중',
    info: {
      polg_id: Number(info.polg_id),
      polg_name: String(info.polg_name),
      data: {
         policy_ids: info.policy_ids || [],
      },
    },
  };

  cmd.content = getContentMapPolToPolgImport(cmd.info);

  return cmd;
}

export function getPolgMapPolToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: info,
  };

  cmd.content = getContentMapPolToPolg(cmd.info);

  return cmd;
}

export function getPolgUnmapPolToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: Number(info.polg_id),
      polg_name: String(info.polg_name),
      data: {
        policy_ids: info.policy_ids || [],
      },
    },
  };

  cmd.content = getContentUnmapPolFromPolg(cmd.info);

  return cmd;
}

export function getPolgUnmapAllPolToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_POLG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_UNMAP_ALL_POL,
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

    cmd.content = getContentUnmapAllPolFromPolg(cmd.info);

    return cmd;
}

export function getPolgUnmapPolToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_ITEM,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: info,
  };

  cmd.content = getContentUnmapPolFromPolg(cmd.info);

  return cmd;
}

export function getPolgMapDvcToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: Number(info.polg_id),
      polg_name: String(info.polg_name),
      dvc_id : String(info.dvc_id),
      dvc_name : String(info.dvc_name),
      data: {
        dvc_ids: [],
      },
    },
  };

  cmd.info.data.dvc_ids.push(String(info.dvc_id));
  cmd.content = getContentMapDvcToPolg(cmd.info);

  return cmd;
}

export function getPolgMapDvcToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: Number(info.polg_id),
      polg_name: String(info.polg_name),
      data: {
        dvc_ids: info.dvc_ids || [],
      },
    },
  };

  cmd.content = getContentMapDvcToPolgImport(cmd.info);

  return cmd;
}

export function getPolgMapDvcToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: info,
  };

  cmd.content = getContentMapDvcToPolg(cmd.info);

  return cmd;
}

export function getPolgUnmapDvcToBulkCmdImport(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_id: Number(info.polg_id),
      polg_name: String(info.polg_name),
      data: {
        dvc_ids: info.dvc_ids || [],
      },
    },
  };
  console.log(cmd);

  cmd.content = getContentUnmapDvcFromPolg(cmd.info);

  return cmd;
}

export function getPolgUnmapDvcToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: info,
  };

  cmd.content = getContentUnmapDvcFromPolg(cmd.info);

  return cmd;
}

export function getPolgUnmapAllDvcToBulkCmdImport(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_POLG,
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

    cmd.content = getContentUnmapAllDvcFromPolg(cmd.info);

    return cmd;
}

export function getPolgPrioPolToBulkCmd(polg_name, polg_id, pol_list) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POLG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_PRIO,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      polg_name: polg_name,
      polg_id: polg_id,
      data: {
        svc_tree_map_list: pol_list.svc_tree_map_list,
      },
    },
  };

  cmd.content = getContentPrioPolToPolg(cmd.info);

  return cmd;
}

// content
export function getContentCreatePolg(info) {
  let content =
    'label: ' +
    String(info.data.label) +
    ', id: ' +
    String(info.data.id) +
    ', parent_id: ' +
    String(info.data.parent_id);
  return content;
}

export function getContentDeletePolg(info) {
  let content = String(info.polg_name) + '(' + String(info.polg_id) + ')';
  return content;
}

export function getContentModifyPolg(info) {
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

export function getContentCopyPolg(info) {
    let content =
    '복사.' +
        String(info.polg_name) +
        ', label: ' +
        String(info.data.label) +
        ', id: ' +
        String(info.data.id) +
        ', parent_id: ' +
        String(info.data.parent_id)
    return content;
}

export function getContentMovePolg(info) {
    let content =
    'Move  ' +
        String(info.polg_name) +
        '(' + String(info.polg_id) +
        ')' +
        ' under ' +
        String(info.target_polg_name) +
        '(' +
        String(info.target_polg_id) + 
        ')';
    return content;
}

export function getContentEnablePolg(info) {
  let content = '';
  if (info.flag) {
    content = '활성 ';
  } else {
    content = '비활성 ';
  }
  content +=
    String(info.polg_name) + '(' + String(info.polg_id) + '). ' + 'id_list: [';
  for (let id of info.data.id_list) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentMapPolToPolg(info) {
  let content =
    'MAP ' +
    String(info.pol_name) +
    '(' +
    String(info.pol_id) +
    ') ' +
    'to ' +
    String(info.polg_name) +
    '(' +
    String(info.polg_id) +
    '). ' +
    'policy_ids: [';
  for (let id of info.data.policy_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentMapPolToPolgImport(info) {
  let content =
    'MAP Pol(s) ' +
    'to ' +
    String(info.polg_name) +
    '(' +
    String(info.polg_id) +
    '). ' +
    'policy_ids: [';
  for (let id of info.data.policy_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentUnmapPolFromPolg(info) {
  let content =
    'UNMAP Pol(s) from ' +
    String(info.polg_name) +
    '(' +
    String(info.polg_id) +
    '). ' +
    'policy_ids: [';
  for (let id of info.data.policy_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentUnmapAllPolFromPolg(info) {
    let content =
        'UNMAP All Pol. ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentMapDvcToPolg(info) {
  let content =
    'MAP ' +
    String(info.dvc_name) +
    '(' +
    String(info.dvc_id).substring(0, 12) +
    ') ' +
    'to ' +
    String(info.polg_name) +
    '(' +
    String(info.polg_id) +
    '). ' +
    'dvc_ids: [';
  for (let id of info.data.dvc_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentMapDvcToPolgImport(info) {
  let content =
    'MAP PGW(s) ' +
    'to ' +
    String(info.polg_name) +
    '(' +
    String(info.polg_id) +
    '). ' +
    'dvc_ids: [';
  for (let id of info.data.dvc_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentUnmapDvcFromPolg(info) {
  let content =
    'UNMAP PGW(s) from ' +
    String(info.polg_name) +
    '(' +
    String(info.polg_id) +
    '). ' +
    'dvc_ids: [';
  for (let id of info.data.dvc_ids) {
    content += String(id) + ', ';
  }
  content += ']';
  return content;
}

export function getContentUnmapAllDvcFromPolg(info) {
    let content =
        'UNMAP All PGW. ' +
        'id_list: [';
    for (let id of info.data.id_list) {
        content += String(id) + ', ';
    }
    content += ']';
    return content;
}

export function getContentPrioPolToPolg(info) {
  let content =
    'PRIORITY ' +
    String(info.polg_name) +
    '(' +
    String(info.polg_id) +
    '). ' +
    'svc_tree_map_list: [';
  for (let svc of info.data.svc_tree_map_list) {
    content +=
      '{tree_id: ' +
      String(svc.tree_id) +
      ', svc_policy_id: ' +
      String(svc.svc_policy_id) +
      ', apply_sort: ' +
      String(svc.apply_sort) +
      '},';
  }
  content += ']';
  return content;
}
