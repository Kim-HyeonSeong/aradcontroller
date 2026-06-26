import * as CstDef from '../../../../commons/CstDef';

export function getHistoryUnauthLogShowToBulkCmd(type, page, search) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_HISTORY_UNAUTH_LOG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      type: type,
      page: page,
      search: search,
      data: null,
    },
  };

  return cmd;
}

export function getHistoryUnauthLogExportToBulkCmd(search) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_HISTORY_UNAUTH_LOG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_EXPORT,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      search: search,
      data: null,
    },
  };

  return cmd;
}

export function getHistoryUnauthLogFilterShowToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_HISTORY_UNAUTH_LOG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_FILTER,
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

export function getHistoryUnauthLogFilterModifyToBulkCmd(filter) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_HISTORY_UNAUTH_LOG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_FILTER,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: filter,
    },
  };

  cmd.content = getContentHistoryUnauthLogFilterModify(cmd.info);

  return cmd;
}

// content
export function getContentHistoryUnauthLogFilterModify(info) {
  let content =
    '필터 설정. ' +
    'show_multicast: ' +
    String(info.data.show_multicast) +
    ', port_list_array: [';
  for (let port of info.data.port_list_array) {
    content += String(port) + ',';
  }
  content += ']';

  return content;
}
