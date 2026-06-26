import * as CstDef from '../../../../commons/CstDef';

export function getIkeGwShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_GATEWAY,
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

export function getIkeGwCreateToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_GATEWAY,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: profile.id,
      profile_name: profile.name,
      data: profile,
    },
  };

  cmd.content = getContentCreateIkeGw(cmd.info);

  return cmd;
}

export function getIkeGwDeleteToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_GATEWAY,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: profile.id,
      profile_name: profile.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIkeGw(cmd.info);

  return cmd;
}

export function getIkeGwDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_GATEWAY,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: info.data.id,
      profile_name: info.data.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIkeGw(cmd.info);

  return cmd;
}

export function getIkeGwModifyToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_GATEWAY,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: profile.id,
      profile_name: profile.name,
      data: profile,
    },
  };

  cmd.content = getContentModifyIkeGw(cmd.info);

  return cmd;
}

export function getIkeGwCopyToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_GATEWAY,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_COPY,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: profile.id,
      profile_name: profile.name,
      data: null,
    },
  };

  cmd.content = getContentCopyIkeGw(cmd.info);

  return cmd;
}

// content
export function getContentCreateIkeGw(info) {
  let content =
    'id: ' +
    String(info.data.id) +
    ', name: ' +
    String(info.data.name) +
    ', version: ' +
    String(info.data.version) +
    ', auth_type: ' +
    String(info.data.auth_type) +
    ', pre_shared_key: ' +
    String(info.data.pre_shared_key) +
    ', exchange_mode: ' +
    String(info.data.exchange_mode) +
    ', ike_crypto_profile_id: ' +
    String(info.data.ike_crypto_profile_id) +
    ', dpd_interval: ' +
    String(info.data.dpd_interval) +
    ', dpd_try_count: ' +
    String(info.data.dpd_try_count) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentDeleteIkeGw(info) {
  let content = String(info.profile_name) + '(' + String(info.profile_id) + ')';
  return content;
}

export function getContentModifyIkeGw(info) {
  let content =
    'id: ' +
    String(info.data.id) +
    ', name: ' +
    String(info.data.name) +
    ', version: ' +
    String(info.data.version) +
    ', auth_type: ' +
    String(info.data.auth_type) +
    ', pre_shared_key: ' +
    String(info.data.pre_shared_key) +
    ', exchange_mode: ' +
    String(info.data.exchange_mode) +
    ', ike_crypto_profile_id: ' +
    String(info.data.ike_crypto_profile_id) +
    ', dpd_interval: ' +
    String(info.data.dpd_interval) +
    ', dpd_try_count: ' +
    String(info.data.dpd_try_count) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentCopyIkeGw(info) {
  let content =
    '복사. ' + String(info.profile_name) + '(' + String(info.profile_id) + '). ';
  return content;
}
