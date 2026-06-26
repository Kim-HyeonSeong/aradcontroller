import * as CstDef from '../../../../commons/CstDef';

export function getIpsecModeAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_MODE,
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

export function getIpsecModeModifyToBulkCmd(mode) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_MODE,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: mode,
    },
  };

  cmd.content = getContentModifyIpsecMode(cmd.info);

  return cmd;
}

// content
export function getContentModifyIpsecMode(info) {
  let content = 'encryption_mode: ' + String(info.data.encryption_mode);
  return content;
}
