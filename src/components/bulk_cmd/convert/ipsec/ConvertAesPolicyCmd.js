import * as CstDef from '../../../../commons/CstDef';

export function getAesPolicyShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_AES_POLICY,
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

export function getAesPolicyModifyToBulkCmd(policy) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_AES_POLICY,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: policy,
    },
  };

  cmd.content = getContentModifyAesPolicy(cmd.info);

  return cmd;
}

// content
export function getContentModifyAesPolicy(info) {
  let content =
    'encryption_scope: ' +
    String(info.data.encryption_scope) +
    ', profile_id: ' +
    String(info.data.profile_id);
  return content;
}
