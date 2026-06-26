import * as CstDef from '../../../../commons/CstDef';

export function getAesProfileShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_AES_PROFILE,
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

export function getAesProfileCreateToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_AES_PROFILE,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: profile,
    },
  };

  cmd.content = getContentCreateAesProfile(cmd.info);

  return cmd;
}

export function getAesProfileDeleteToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_AES_PROFILE,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      name: profile.name,
      id: profile.id,
      data: null,
    },
  };

  cmd.content = getContentDeleteAesProfile(cmd.info);

  return cmd;
}

export function getAesProfileModifyToBulkCmd(id, profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_AES_PROFILE,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      id: id,
      data: profile,
    },
  };

  cmd.content = getContentModifyAesProfile(cmd.info);

  return cmd;
}

// content
export function getContentCreateAesProfile(info) {
  let content =
    'profile: {' +
    'id: ' +
    String(info.data.profile.id) +
    ', name: ' +
    String(info.data.profile.name) +
    ', vr_encrypt_mode: ' +
    String(info.data.profile.vr_encrypt_mode) +
    '}, ' +
    'mapped_vr: [';
  for (let vr of info.data.mapped_vr) {
    content += '{id: ' + String(vr.id) + '}, ';
  }
  content += ']';
  return content;
}

export function getContentDeleteAesProfile(info) {
  let content = 'name: ' + String(info.name) + '(' + String(info.id) + ').';
  return content;
}

export function getContentModifyAesProfile(info) {
  let content =
    'profile: {' +
    'id: ' +
    String(info.data.profile.id) +
    ', name: ' +
    String(info.data.profile.name) +
    ', vr_encrypt_mode: ' +
    String(info.data.profile.vr_encrypt_mode) +
    '}, ' +
    'mapped_vr: [';
  for (let vr of info.data.mapped_vr) {
    content += '{id: ' + String(vr.id) + '}, ';
  }
  content += ']';
  return content;
}
