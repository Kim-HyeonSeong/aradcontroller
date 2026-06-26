import * as CstDef from '../../../../commons/CstDef';

export function getIkeCryptoShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_CRYPTO,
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

export function getIkeCryptoCreateToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_CRYPTO,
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

  cmd.content = getContentCreateIkeCrypto(cmd.info);

  return cmd;
}

export function getIkeCryptoDeleteToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_CRYPTO,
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

  cmd.content = getContentDeleteIkeCrypto(cmd.info);

  return cmd;
}

export function getIkeCryptoDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_CRYPTO,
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

  cmd.content = getContentDeleteIkeCrypto(cmd.info);

  return cmd;
}

export function getIkeCryptoModifyToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_CRYPTO,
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

  cmd.content = getContentModifyIkeCrypto(cmd.info);

  return cmd;
}

export function getIkeCryptoCopyToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IKE_CRYPTO,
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

  cmd.content = getContentCopyIkeCrypto(cmd.info);

  return cmd;
}

// content
export function getContentCreateIkeCrypto(info) {
  let content =
    'id: ' +
    String(info.data.id) +
    ', name: ' +
    String(info.data.name) +
    ', dh_group: ' +
    String(info.data.dh_group) +
    ', authentication_mode: ' +
    String(info.data.authentication_mode) +
    ', encryption_mode: ' +
    String(info.data.encryption_mode) +
    ', key_lifetime: ' +
    String(info.data.key_lifetime) +
    ', key_lifetime_unit: ' +
    String(info.data.key_lifetime_unit) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentDeleteIkeCrypto(info) {
  let content = String(info.profile_name) + '(' + String(info.profile_id) + ')';
  return content;
}

export function getContentModifyIkeCrypto(info) {
  let content =
    'id: ' +
    String(info.data.id) +
    ', name: ' +
    String(info.data.name) +
    ', dh_group: ' +
    String(info.data.dh_group) +
    ', authentication_mode: ' +
    String(info.data.authentication_mode) +
    ', encryption_mode: ' +
    String(info.data.encryption_mode) +
    ', key_lifetime: ' +
    String(info.data.key_lifetime) +
    ', key_lifetime_unit: ' +
    String(info.data.key_lifetime_unit) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentCopyIkeCrypto(info) {
  let content =
    '복사. ' + String(info.profile_name) + '(' + String(info.profile_id) + '). ';
  return content;
}
