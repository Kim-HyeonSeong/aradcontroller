import * as CstDef from '../../../../commons/CstDef';

export function getDvcgShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGWG,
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

export function getDvcgShowDefToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGWG,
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

export function getDvcgShowMapDvcToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGWG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvcg_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getDvcgCreateToBulkCmd(dvcg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGWG,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvcg_id: dvcg.id,
      dvcg_name: dvcg.label,
      data: {
        id: dvcg.id,
        label: dvcg.label,
        parent_id: dvcg.parent_id,
      },
    },
  };

  cmd.content = getContentCreateDvcg(cmd.info);

  return cmd;
}

export function getDvcgDeleteToBulkCmd(dvcg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGWG,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvcg_id: dvcg.id,
      dvcg_name: dvcg.label,
      data: null,
    },
  };

  cmd.content = getContentDvcgDelete(cmd.info);

  return cmd;
}

export function getDvcgModifyToBulkCmd(dvcg) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_PGWG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      dvcg_id: dvcg.id,
      dvcg_name: dvcg.label,
      data: {
        id: dvcg.id,
        label: dvcg.label,
        parent_id: dvcg.parent_id,
        prefix_label: dvcg.prefix_label,
        sort: dvcg.sort,
      },
    },
  };

  cmd.content = getContentModifyDvcg(cmd.info);

  return cmd;
}

export function getDvcgCopyToBulkCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_PGWG,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_COPY,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            dvcg_id: info.dvcg_id,
            dvcg_name: info.dvcg_name,
            data: info.data
        },
    };

    cmd.content = getContentCopyDvcg(cmd.info);

    return cmd;
}

export function getDvcgMoveToBulkCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_PGWG,
        content: '',
        method: CstDef.BULK_METHOD_PUT,
        action: CstDef.NEW_BULK_ACTION_MOVE,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_ADD,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            dvcg_id: info.dvcg_id,
            dvcg_name: info.dvcg_name,
            target_dvcg_id: info.target_dvcg_id,
            target_dvcg_name: info.target_dvcg_name,
            data: null
        },
    };

    cmd.content = getContentMoveDvcg(cmd.info);

    return cmd;
}

// content
export function getContentCreateDvcg(info) {
  let content =
    'label: ' +
    String(info.data.label) +
    ', id: ' +
    String(info.data.id) +
    ', parent_id: ' +
    String(info.data.parent_id);
  return content;
}

export function getContentDvcgDelete(info) {
  let content = String(info.dvcg_name) + '(' + String(info.dvcg_id) + ')';
  return content;
}

export function getContentModifyDvcg(info) {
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

export function getContentCopyDvcg(info) {
    let content =
    '복사.' +
        String(info.data.label) +
        '(' + String(info.data.id) +
        ')' +
        ', label: ' +
        String(info.data.label) +
        ', id: ' +
        String(info.data.id) +
        ', parent_id: ' +
        String(info.data.parent_id)
    return content;
}

export function getContentMoveDvcg(info) {
    let content =
    'Move  ' +
        String(info.dvcg_name) +
        '(' + String(info.dvcg_id) +
        ')' +
        ' under ' +
        String(info.target_dvcg_name) +
        '(' +
        String(info.target_dvcg_id) + 
        ')';
    return content;
}
