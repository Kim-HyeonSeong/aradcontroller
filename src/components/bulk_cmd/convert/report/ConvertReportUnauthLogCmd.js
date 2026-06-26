import * as CstDef from '../../../../commons/CstDef';

export function getReportUnauthLogToBulkCmd(type, search) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_REPORT_UNAUTH_LOG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      type: type,
      search: search,
      data: null,
    },
  };

  return cmd;
}

// content
